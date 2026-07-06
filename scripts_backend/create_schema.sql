-- IFSC reference tables. Applied automatically by the ingestion
-- pipeline on every run, so everything must be IF NOT EXISTS.

CREATE TABLE IF NOT EXISTS banks (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS states (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) UNIQUE NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL,
    iso3166 VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS districts (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    slug VARCHAR(255) NOT NULL,
    state_id BIGINT REFERENCES states(id),
    UNIQUE(name, state_id),
    UNIQUE(slug, state_id)
);

CREATE TABLE IF NOT EXISTS branches (
    ifsc VARCHAR(20) PRIMARY KEY,
    bank_id BIGINT REFERENCES banks(id),
    -- nullable: a handful of branches have no state in the source data
    state_id BIGINT REFERENCES states(id),

    branch_name VARCHAR(255),
    centre VARCHAR(255),
    district_id BIGINT REFERENCES districts(id),
    city VARCHAR(255),

    address TEXT,
    contact VARCHAR(100),

    imps BOOLEAN,
    rtgs BOOLEAN,
    neft BOOLEAN,
    upi BOOLEAN,

    micr VARCHAR(50),
    swift VARCHAR(50)
);

-- FK columns are not indexed automatically; these serve reader
-- queries like "all branches of bank X"
CREATE INDEX IF NOT EXISTS idx_branches_bank_id ON branches(bank_id);
CREATE INDEX IF NOT EXISTS idx_branches_state_id ON branches(state_id);
CREATE INDEX IF NOT EXISTS idx_branches_district_id ON branches(district_id);
