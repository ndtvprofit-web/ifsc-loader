import psycopg
from psycopg.rows import dict_row
from django.conf import settings

def _connect():
    db = settings.DATABASES["default"]
    return psycopg.connect(
        host=db["HOST"],
        port=db["PORT"] or "5432",
        dbname=db["NAME"],
        user=db["USER"],
        password=db["PASSWORD"],
        row_factory=dict_row
    )

def get_banks():
    """GET /banks"""
    with _connect() as conn:
        with conn.cursor() as cur:
            cur.execute("SELECT id, name, slug FROM banks ORDER BY name")
            return cur.fetchall()

def get_states(bank_id: int = None, bank_slug: str = None):
    """GET /states"""
    with _connect() as conn:
        with conn.cursor() as cur:
            if bank_slug:
                cur.execute("""
                    SELECT DISTINCT s.id, s.name, s.iso3166, s.slug 
                    FROM states s
                    JOIN branches b ON b.state_id = s.id
                    JOIN banks bk ON b.bank_id = bk.id
                    WHERE bk.slug = %s
                    ORDER BY s.name
                """, (bank_slug,))
            else:
                cur.execute("""
                    SELECT DISTINCT s.id, s.name, s.iso3166, s.slug 
                    FROM states s
                    JOIN branches b ON b.state_id = s.id
                    WHERE b.bank_id = %s
                    ORDER BY s.name
                """, (bank_id,))
            return cur.fetchall()

def get_districts(bank_id: int = None, state_id: int = None, bank_slug: str = None, state_slug: str = None):
    """GET /districts"""
    with _connect() as conn:
        with conn.cursor() as cur:
            if bank_slug and state_slug:
                cur.execute("""
                    SELECT DISTINCT d.id, d.name, d.slug 
                    FROM districts d
                    JOIN branches b ON b.district_id = d.id
                    JOIN banks bk ON b.bank_id = bk.id
                    JOIN states st ON b.state_id = st.id
                    WHERE bk.slug = %s AND st.slug = %s
                    ORDER BY d.name
                """, (bank_slug, state_slug))
            else:
                cur.execute("""
                    SELECT DISTINCT d.id, d.name, d.slug 
                    FROM districts d
                    JOIN branches b ON b.district_id = d.id
                    WHERE b.bank_id = %s AND b.state_id = %s
                    ORDER BY d.name
                """, (bank_id, state_id))
            return cur.fetchall()

def get_branches(bank_id: int = None, state_id: int = None, district_id: int = None, bank_slug: str = None, state_slug: str = None, district_slug: str = None):
    """GET /branches"""
    with _connect() as conn:
        with conn.cursor() as cur:
            if bank_slug and state_slug and district_slug:
                cur.execute("""
                    SELECT b.ifsc, b.branch_name, b.centre, b.city, b.address, b.contact,
                           b.imps, b.rtgs, b.neft, b.upi, b.micr, b.swift
                    FROM branches b
                    JOIN banks bk ON b.bank_id = bk.id
                    JOIN states st ON b.state_id = st.id
                    JOIN districts d ON b.district_id = d.id
                    WHERE bk.slug = %s AND st.slug = %s AND d.slug = %s
                    ORDER BY b.branch_name
                """, (bank_slug, state_slug, district_slug))
            else:
                cur.execute("""
                    SELECT ifsc, branch_name, centre, city, address, contact,
                           imps, rtgs, neft, upi, micr, swift
                    FROM branches
                    WHERE bank_id = %s AND state_id = %s AND district_id = %s
                    ORDER BY branch_name
                """, (bank_id, state_id, district_id))
            return cur.fetchall()

def get_ifsc(branch_id: str):
    """GET /ifsc?branch_id={id}"""
    with _connect() as conn:
        with conn.cursor() as cur:
            cur.execute("""
                SELECT b.ifsc, b.branch_name, b.centre, b.city, b.address, b.contact,
                       b.imps, b.rtgs, b.neft, b.upi, b.micr, b.swift,
                       bk.name as bank_name,
                       s.name as state_name,
                       d.name as district_name
                FROM branches b
                LEFT JOIN banks bk ON b.bank_id = bk.id
                LEFT JOIN states s ON b.state_id = s.id
                LEFT JOIN districts d ON b.district_id = d.id
                WHERE b.ifsc = %s
            """, (branch_id,))
            return cur.fetchone()
