"""IFSC ETL pipeline: download -> clean -> validate -> merge into PostgreSQL.

The latest IFSC release is always downloaded and processed in memory;
nothing is written to disk, so runs can never pick up stale data.

The database load is a stage-and-merge: fresh data is bulk-copied into a
temp table, then upserted by natural key (bank/state name, branch IFSC)
and rows that disappeared upstream are pruned. Surrogate IDs stay stable
across runs and readers are never blocked by an exclusive lock.

Entry points: the ``/api/ifsc/ingestions/`` endpoint (via ``ifsc.runner``)
and the ``manage.py ingest_ifsc`` management command.
"""
import csv
import logging
import re
from io import StringIO
from pathlib import Path

def slugify(text):
    if not text: return ""
    text = text.lower().replace('&', 'and')
    text = re.sub(r'[^a-z0-9]+', '-', text)
    return text.strip('-')

import psycopg
import requests
from django.conf import settings

logger = logging.getLogger(__name__)

IFSC_CSV_URL = "https://github.com/razorpay/ifsc/releases/latest/download/IFSC.csv"

SCHEMA_PATH = Path(__file__).resolve().parent / "sql" / "create_schema.sql"

STRING_COLUMNS = [
    "BANK",
    "IFSC",
    "BRANCH",
    "CENTRE",
    "DISTRICT",
    "STATE",
    "ADDRESS",
    "CONTACT",
    "CITY",
    "ISO3166",
    "MICR",
    "SWIFT"
]

#identifier columns normalized to uppercase
UPPERCASE_COLUMNS = {"BANK", "IFSC", "STATE", "ISO3166", "SWIFT"}

BOOLEAN_COLUMNS = ["IMPS", "RTGS", "NEFT", "UPI"]

#values treated as missing
PLACEHOLDERS = {"", "NA", "N/A", "NULL"}

#staging column -> source CSV column
STAGING_COLUMNS = [
    ("ifsc", "IFSC"),
    ("bank", "BANK"),
    ("bank_slug", "BANK"),
    ("state", "STATE"),
    ("state_slug", "STATE"),
    ("iso3166", "ISO3166"),
    ("branch_name", "BRANCH"),
    ("centre", "CENTRE"),
    ("district", "DISTRICT"),
    ("district_slug", "DISTRICT"),
    ("city", "CITY"),
    ("address", "ADDRESS"),
    ("contact", "CONTACT"),
    ("imps", "IMPS"),
    ("rtgs", "RTGS"),
    ("neft", "NEFT"),
    ("upi", "UPI"),
    ("micr", "MICR"),
    ("swift", "SWIFT")
]

CREATE_STAGING = """
    CREATE TEMP TABLE staging (
        ifsc TEXT,
        bank TEXT,
        bank_slug TEXT,
        state TEXT,
        state_slug TEXT,
        iso3166 TEXT,
        branch_name TEXT,
        centre TEXT,
        district TEXT,
        district_slug TEXT,
        city TEXT,
        address TEXT,
        contact TEXT,
        imps BOOLEAN,
        rtgs BOOLEAN,
        neft BOOLEAN,
        upi BOOLEAN,
        micr TEXT,
        swift TEXT
    ) ON COMMIT DROP
"""

MERGE_BANKS = """
    INSERT INTO banks (name, slug)
    SELECT DISTINCT bank, bank_slug FROM staging WHERE bank IS NOT NULL
    ON CONFLICT (name) DO NOTHING
"""

MERGE_STATES = """
    INSERT INTO states (name, slug, iso3166)
    SELECT DISTINCT ON (state) state, state_slug, iso3166
    FROM staging WHERE state IS NOT NULL
    ON CONFLICT (name) DO UPDATE SET iso3166 = EXCLUDED.iso3166
    WHERE states.iso3166 IS DISTINCT FROM EXCLUDED.iso3166
"""

MERGE_DISTRICTS = """
    INSERT INTO districts (name, slug, state_id)
    SELECT DISTINCT s.district, s.district_slug, st.id
    FROM staging s
    JOIN states st ON st.name = s.state
    WHERE s.district IS NOT NULL
    ON CONFLICT (name, state_id) DO NOTHING
"""

#the WHERE clause skips rows whose values are unchanged, so an
#identical monthly release rewrites nothing
MERGE_BRANCHES = """
    INSERT INTO branches (ifsc, bank_id, state_id, district_id, branch_name, centre,
                          city, address, contact, imps, rtgs,
                          neft, upi, micr, swift)
    SELECT s.ifsc, b.id, st.id, d.id, s.branch_name, s.centre,
           s.city, s.address, s.contact, s.imps, s.rtgs,
           s.neft, s.upi, s.micr, s.swift
    FROM staging s
    LEFT JOIN banks b ON b.name = s.bank
    LEFT JOIN states st ON st.name = s.state
    LEFT JOIN districts d ON d.name = s.district AND d.state_id = st.id
    ON CONFLICT (ifsc) DO UPDATE SET
        bank_id = EXCLUDED.bank_id,
        state_id = EXCLUDED.state_id,
        district_id = EXCLUDED.district_id,
        branch_name = EXCLUDED.branch_name,
        centre = EXCLUDED.centre,
        city = EXCLUDED.city,
        address = EXCLUDED.address,
        contact = EXCLUDED.contact,
        imps = EXCLUDED.imps,
        rtgs = EXCLUDED.rtgs,
        neft = EXCLUDED.neft,
        upi = EXCLUDED.upi,
        micr = EXCLUDED.micr,
        swift = EXCLUDED.swift
    WHERE (branches.bank_id, branches.state_id, branches.district_id, branches.branch_name,
           branches.centre, branches.city,
           branches.address, branches.contact, branches.imps,
           branches.rtgs, branches.neft, branches.upi,
           branches.micr, branches.swift)
          IS DISTINCT FROM
          (EXCLUDED.bank_id, EXCLUDED.state_id, EXCLUDED.district_id, EXCLUDED.branch_name,
           EXCLUDED.centre, EXCLUDED.city,
           EXCLUDED.address, EXCLUDED.contact, EXCLUDED.imps,
           EXCLUDED.rtgs, EXCLUDED.neft, EXCLUDED.upi,
           EXCLUDED.micr, EXCLUDED.swift)
"""

PRUNE_BRANCHES = """
    DELETE FROM branches br
    WHERE NOT EXISTS (SELECT 1 FROM staging s WHERE s.ifsc = br.ifsc)
"""

PRUNE_DISTRICTS = """
    DELETE FROM districts d
    WHERE NOT EXISTS (SELECT 1 FROM branches br WHERE br.district_id = d.id)
"""

PRUNE_BANKS = """
    DELETE FROM banks b
    WHERE NOT EXISTS (SELECT 1 FROM branches br WHERE br.bank_id = b.id)
"""

PRUNE_STATES = """
    DELETE FROM states st
    WHERE NOT EXISTS (SELECT 1 FROM branches br WHERE br.state_id = st.id)
"""

def download_csv():
    logger.info("Downloading latest IFSC dataset...")

    response = requests.get(IFSC_CSV_URL, timeout=120)
    response.raise_for_status()

    # decode explicitly: GitHub serves the file as octet-stream, so
    # requests would otherwise guess the wrong charset; utf-8-sig
    # also strips a BOM if one is ever added
    text = response.content.decode("utf-8-sig")

    logger.info("Downloaded %.1f MB", len(response.content) / 1024 / 1024)
    return text

def parse_csv(text):
    reader = csv.reader(StringIO(text))
    header = next(reader)
    rows = list(reader)

    logger.info("Parsed %d rows", len(rows))
    return header, rows

def clean_data(header, rows):
    string_idx = [
        (header.index(col), col in UPPERCASE_COLUMNS)
        for col in STRING_COLUMNS
    ]
    boolean_idx = [header.index(col) for col in BOOLEAN_COLUMNS]
    district_idx = header.index("DISTRICT")

    for row in rows:
        for i, uppercase in string_idx:
            value = row[i].strip()
            if value.upper() in PLACEHOLDERS:
                row[i] = None
            elif uppercase:
                row[i] = value.upper()
            else:
                row[i] = value

        for i in boolean_idx:
            row[i] = row[i].strip().lower() == "true"

        if row[district_idx] is not None:
            row[district_idx] = row[district_idx].title()

    return rows

def validate_data(header, rows):
    ifsc_idx = header.index("IFSC")
    seen = set()

    for row in rows:
        ifsc = row[ifsc_idx]

        if ifsc is None:
            raise ValueError("IFSC contains null values")

        if ifsc in seen:
            raise ValueError("Duplicate IFSC values detected")

        seen.add(ifsc)

def _connect():
    db = settings.DATABASES["default"]
    return psycopg.connect(
        host=db["HOST"],
        port=db["PORT"] or "5432",
        dbname=db["NAME"],
        user=db["USER"],
        password=db["PASSWORD"]
    )

def merge_into_postgres(header, rows):
    staging_idx = [header.index(csv_col) for _, csv_col in STAGING_COLUMNS]
    staging_cols = ", ".join(col for col, _ in STAGING_COLUMNS)

    # connection context manager = single transaction: if any step
    # fails, everything rolls back and the previous data stays intact
    with _connect() as conn:
        with conn.cursor() as cur:
            cur.execute(SCHEMA_PATH.read_text())

            cur.execute(CREATE_STAGING)
            with cur.copy(f"COPY staging ({staging_cols}) FROM STDIN") as copy:
                for row in rows:
                    out_row = []
                    for i, (col_name, csv_col) in enumerate(STAGING_COLUMNS):
                        val = row[header.index(csv_col)]
                        if col_name.endswith('_slug'):
                            out_row.append(slugify(val))
                        else:
                            out_row.append(val)
                    copy.write_row(out_row)

            cur.execute("SELECT count(*) FROM branches")
            branches_before = cur.fetchone()[0]

            cur.execute(MERGE_BANKS)
            banks_added = cur.rowcount

            cur.execute(MERGE_STATES)
            states_changed = cur.rowcount

            cur.execute(MERGE_DISTRICTS)
            districts_added = cur.rowcount

            cur.execute(MERGE_BRANCHES)
            branches_upserted = cur.rowcount

            cur.execute(PRUNE_BRANCHES)
            branches_removed = cur.rowcount

            cur.execute(PRUNE_DISTRICTS)
            districts_removed = cur.rowcount

            cur.execute(PRUNE_BANKS)
            banks_removed = cur.rowcount

            cur.execute(PRUNE_STATES)
            states_removed = cur.rowcount

    branches_added = len(rows) - (branches_before - branches_removed)

    summary = {
        "total_branches": len(rows),
        "branches_added": branches_added,
        "branches_updated": branches_upserted - branches_added,
        "branches_removed": branches_removed,
        "banks_added": banks_added,
        "banks_removed": banks_removed,
        "states_changed": states_changed,
        "states_removed": states_removed,
        "districts_added": districts_added,
        "districts_removed": districts_removed
    }
    logger.info("IFSC merge complete: %s", summary)
    return summary

def run_pipeline():
    """Download, clean, validate and merge the latest IFSC dataset.

    Returns a summary dict of what changed; raises on any failure.
    """
    header, rows = parse_csv(download_csv())
    rows = clean_data(header, rows)
    validate_data(header, rows)
    return merge_into_postgres(header, rows)
