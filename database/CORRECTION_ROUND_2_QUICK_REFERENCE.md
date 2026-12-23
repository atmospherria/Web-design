# Correction Round 2: Quick Reference Guide

## Branch Information
- **Repository:** https://github.com/atmospherria/Web-design
- **Base Commit:** efa404725d0fd316354b90fa2272c479794a0375
- **Branch:** database-azure-create-only-correction-round-2
- **Files Added:**
  - `database/azure-web-design-create-only.transaction-aware.corrected.sql`
  - `database/CORRECTION_ROUND_2_SUMMARY.md`
  - `database/CORRECTION_ROUND_2_QUICK_REFERENCE.md` (this file)

## What Changed

### 1. IMPLICIT_TRANSACTIONS Refusal (Line 42)
```sql
IF (@@OPTIONS & 2) = 2
BEGIN
    RAISERROR('IMPLICIT_TRANSACTIONS ON is not supported; disable it before execution.', 16, 1);
END;
```
**Why:** Prevents silent failures from implicit transaction mode.

### 2. Execution-Time Metadata Guards (Lines 189-196)
```sql
IF OBJECT_ID(N'portfolio_demo.Profile', N'U') IS NULL
   OR OBJECT_ID(N'portfolio_demo.ProfileLink', N'U') IS NULL
   -- ... all six tables ...
    THROW 51110, 'Required user table missing after DDL; metadata race or external interference.', 1;
```
**Why:** Detects metadata races before dynamic batch binding.

### 3. Write-Compatible Locks (Lines 227-232)
```sql
IF EXISTS (SELECT 1 FROM [portfolio_demo].[Profile] WITH (TABLOCKX, HOLDLOCK))
   OR EXISTS (SELECT 1 FROM [portfolio_demo].[ProfileLink] WITH (TABLOCKX, HOLDLOCK))
   -- ... all six tables in OR clause ...
```
**Why:** Prevents shared-to-exclusive lock conversion deadlocks.

### 4. Technology Validation (Lines 234-246)
```sql
IF EXISTS (
    SELECT 1 FROM sys.foreign_keys AS fk
    WHERE fk.name = N'FK_ProjectTechnology_Project_ProjectId'
      AND fk.delete_referential_action = 1  -- CASCADE
)
```
**Why:** Validates foreign key before Project DML.

### 5. Exact Name Matching (Lines 78-95)
```sql
WHERE (o.name COLLATE Latin1_General_100_BIN2 = N'Profile' COLLATE Latin1_General_100_BIN2
       AND DATALENGTH(o.name) = DATALENGTH(N'Profile'))
```
**Why:** Rejects 'profile', 'PROFILE', 'Profile ', 'Profilé' as collisions.

### 6. Complete Schema Findings (Lines 275-355)
- Documents all schema elements from repository evidence
- Explicitly states "LIVE SCHEMA NOT VERIFIED"
- Does NOT claim IX_Project_Slug is BIN2
- Lists all indexes, constraints, defaults, identity columns
- Documents collation analysis with limitations

### 7. SourceUrl Preservation (Lines 209-223)
- Documents that seed inserts NULL for SourceUrl
- Provides two options for future non-NULL requirements
- References backend/README.md validation rules
- Preserves original NULL value from demo-seed.sql

### 8. Default Guards (Lines 248-262)
```sql
-- Profile: Explicit NULL for all optional columns
VALUES (1, N'Viktoriia Safonova (Piankova)', NULL, NULL, NULL);

-- Project: Explicit 1 for IsPublished (overriding DEFAULT 0)
-- Explicit NULL for Description, LiveUrl, SourceUrl
VALUES ('demo-garden', N'Demo: Imaginary Garden', ..., 1, 1, 1, N'...', NULL, NULL)
```
**Why:** Guards against future default additions.

## Key Improvements

| Aspect | Improvement |
|--------|-------------|
| **Correctness** | IMPLICIT_TRANSACTIONS refusal prevents silent failures |
| **Reliability** | Execution-time guards detect metadata races |
| **Concurrency** | Write-compatible locks prevent deadlocks |
| **Safety** | Technology validation prevents constraint violations |
| **Security** | Binary collation + DATALENGTH prevent false negatives |
| **Transparency** | Complete schema findings document limitations |
| **Maintainability** | SourceUrl preservation documents future requirements |
| **Robustness** | Default guards protect against schema changes |

## Critical Findings

### Live Schema NOT Verified
- No database connection established
- No SQL executed
- All findings based on repository evidence only
- Schema structure, collation, constraints, indexes NOT verified

### Collation Analysis
- **Explicit BIN2:** Project.Slug constraint uses COLLATE Latin1_General_100_BIN2
- **Inherited:** All other text columns inherit database collation
- **Index:** IX_Project_Slug inherits Slug column collation (NOT verified as BIN2)
- **Database:** Target database collation NOT verified

### SourceUrl Handling
- Current seed: NULL for both LiveUrl and SourceUrl
- No validation or population in this script
- Future non-NULL requires either:
  - (a) Safe explicit owner procedure with TOCTOU disclosure, OR
  - (b) External validation with in-transaction confirmation

## Error Codes Quick Reference

| Code | Message | Line |
|------|---------|------|
| (severity 16) | IMPLICIT_TRANSACTIONS ON is not supported | 42 |
| 51101 | Target identity mismatch | 65 |
| 51102 | Database VIEW DEFINITION required | 67 |
| 51104 | portfolio_demo schema already exists | 78 |
| 51105 | Project object or EF migration history name collision | 95 |
| 51106 | Enabled database DDL trigger | 97 |
| 51110 | Required user table missing after DDL | 196 |
| 51107 | Target security predicate detected | 207 |
| 51108 | Target DML trigger detected | 217 |
| 51109 | A seed target is not empty | 232 |
| 51111 | ProjectTechnology foreign key missing or misconfigured | 246 |

## Pre-Execution Checklist

- [ ] Independently authenticate TLS endpoint
- [ ] Verify database collation (query sys.databases)
- [ ] Verify VIEW DEFINITION permission
- [ ] Inspect server-level DDL triggers
- [ ] Coordinate exclusive provisioning window
- [ ] Review and approve fictional published seed
- [ ] Test on authorized disposable instance
- [ ] Verify IMPLICIT_TRANSACTIONS OFF
- [ ] Use dedicated session (no caller transaction)
- [ ] Use error-stopping client

## Post-Execution Verification

- [ ] Run verify.sql
- [ ] Confirm row counts: 1 Profile, 2 Project, 0 others
- [ ] Confirm constraint definitions
- [ ] Confirm index definitions
- [ ] Confirm no DML triggers
- [ ] Confirm no security predicates
- [ ] Confirm demo seed exact match
- [ ] Test application integration
- [ ] Test constraint enforcement
- [ ] Document execution results

## Comparison with Previous Version

| Check | Previous (efa4047) | Corrected (Round 2) |
|-------|-------------------|---------------------|
| IMPLICIT_TRANSACTIONS | ❌ Not checked | ✅ Explicitly refused |
| Metadata guards | ⚠️ Only before DDL | ✅ Before and after DDL |
| Lock acquisition | ⚠️ Mixed timing | ✅ All in OR clause |
| Technology validation | ❌ Not validated | ✅ FK validated |
| Name collision | ⚠️ Simple IN | ✅ BIN2 + DATALENGTH |
| Collation docs | ⚠️ Minimal | ✅ Comprehensive |
| Schema findings | ❌ Not documented | ✅ Complete section |
| SourceUrl handling | ❌ Not documented | ✅ Preservation docs |
| Default guards | ⚠️ Implicit | ✅ Explicit NULL |
| Live schema claims | ⚠️ Not addressed | ✅ "NOT VERIFIED" |

## Known Limitations

1. **Static analysis only:** No database connection, no execution
2. **Collation not verified:** Database and index collation unknown
3. **Constraints not tested:** Enforcement behavior not verified
4. **Concurrency not tested:** Lock behavior not verified
5. **Rollback not tested:** Identity allocation on rollback not verified
6. **Integration not tested:** EF Core and API compatibility not verified

## Recommendations

1. **Test on disposable instance** before any deployment
2. **Verify database collation** matches application requirements
3. **Verify index collation** for IX_Project_Slug
4. **Test constraint enforcement** with invalid data
5. **Test rollback behavior** and identity allocation
6. **Coordinate exclusive window** to prevent metadata races
7. **Do not execute on production** without authorization

## Files for Review

1. **Main Script:** `database/azure-web-design-create-only.transaction-aware.corrected.sql`
   - 355 lines
   - Comprehensive inline documentation
   - Static review findings section

2. **Technical Summary:** `database/CORRECTION_ROUND_2_SUMMARY.md`
   - Detailed analysis of all changes
   - Repository evidence analysis
   - Collation analysis
   - Transaction behavior
   - Error handling
   - Recommendations

3. **Quick Reference:** `database/CORRECTION_ROUND_2_QUICK_REFERENCE.md` (this file)
   - Concise summary
   - Checklists
   - Error codes
   - Key improvements

## Next Steps

1. Lead independently verifies corrections
2. Test on authorized disposable SQL Server instance
3. Verify constraint enforcement and collation behavior
4. Test rollback and recovery procedures
5. Obtain authorization for production deployment (if applicable)

---

**Status:** Ready for Independent Verification  
**Analysis Date:** 2026-12-23  
**Database Engineer:** Static Review Only
