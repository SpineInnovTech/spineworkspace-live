-- =============================================================================
-- 114_spine_field_definitions_legacy_081.sql
--
-- Moves the 081 spine.field_definitions table aside so that the Adaptive Spine
-- Base Schema v1 can create spine.field_definitions in its own shape.
--
-- Why: 081 created spine.field_definitions (entity_type, field_key, semantics,
-- status, source). The Base Schema v1 defines a different table under the same
-- name. Against a database that already has 081:
--   - CREATE TABLE IF NOT EXISTS skips the new table, and its first index fails;
--   - renaming only the table keeps the constraint and index names
--     (field_definitions_pkey, field_definitions_tenant_id_entity_type_field_key_key),
--     which the new table's default names collide with.
--
-- What it does, once, and only to the exact 081 shape:
--   spine.field_definitions        -> spine.field_definitions_legacy_081
--   field_definitions_<suffix>     -> fd_legacy_081_<suffix>   (constraints, and the
--                                     indexes behind them; other indexes the same way)
-- Nothing is dropped and no row is touched.
--
-- It refuses, and changes nothing, when the 081 table holds rows or another
-- object depends on it (a view, a foreign key, a function body). Moving either
-- aside silently would detach them from the new table; that needs a reviewed
-- data migration instead.
--
-- Re-runnable: after the move, or on a database that never had 081, it does
-- nothing. A spine.field_definitions in any other shape is left alone.
-- =============================================================================

DO $$
DECLARE
  legacy_columns CONSTANT text[] := ARRAY[
    'created_at', 'entity_type', 'field_key', 'id', 'semantics',
    'source', 'status', 'tenant_id', 'updated_at'
  ];
  found_columns  text[];
  row_count      bigint;
  dependents     text;
  item           record;
BEGIN
  IF to_regclass('spine.field_definitions_legacy_081') IS NOT NULL THEN
    RAISE NOTICE '114: spine.field_definitions_legacy_081 already exists; nothing to do';
    RETURN;
  END IF;

  IF to_regclass('spine.field_definitions') IS NULL THEN
    RAISE NOTICE '114: no spine.field_definitions; nothing to move';
    RETURN;
  END IF;

  SELECT array_agg(column_name::text ORDER BY column_name::text)
    INTO found_columns
    FROM information_schema.columns
   WHERE table_schema = 'spine' AND table_name = 'field_definitions';

  IF found_columns IS DISTINCT FROM legacy_columns THEN
    RAISE NOTICE '114: spine.field_definitions is not the 081 shape (%); left as it is', found_columns;
    RETURN;
  END IF;

  EXECUTE 'SELECT count(*) FROM spine.field_definitions' INTO row_count;
  IF row_count > 0 THEN
    RAISE EXCEPTION '114: spine.field_definitions (081) holds % row(s); migrate them deliberately before Base Schema v1', row_count;
  END IF;

  SELECT string_agg(DISTINCT dependent, ', ')
    INTO dependents
    FROM (
      SELECT 'view ' || v.oid::regclass::text AS dependent
        FROM pg_depend d
        JOIN pg_rewrite r ON r.oid = d.objid
        JOIN pg_class v ON v.oid = r.ev_class
       WHERE d.refobjid = 'spine.field_definitions'::regclass
         AND v.oid <> 'spine.field_definitions'::regclass
      UNION ALL
      SELECT 'foreign key ' || c.conname || ' on ' || c.conrelid::regclass::text
        FROM pg_constraint c
       WHERE c.contype = 'f' AND c.confrelid = 'spine.field_definitions'::regclass
      UNION ALL
      SELECT 'function ' || p.oid::regprocedure::text
        FROM pg_proc p
        JOIN pg_namespace n ON n.oid = p.pronamespace
       WHERE n.nspname NOT IN ('pg_catalog', 'information_schema')
         AND p.prosrc ~* '\mspine\.field_definitions\M'
    ) d;

  IF dependents IS NOT NULL THEN
    RAISE EXCEPTION '114: spine.field_definitions (081) has dependents (%); move them deliberately before Base Schema v1', dependents;
  END IF;

  ALTER TABLE spine.field_definitions RENAME TO field_definitions_legacy_081;

  -- Constraints first: renaming a primary-key or unique constraint renames its index.
  FOR item IN
    SELECT conname
      FROM pg_constraint
     WHERE conrelid = 'spine.field_definitions_legacy_081'::regclass
       AND conname LIKE 'field\_definitions\_%'
  LOOP
    EXECUTE format(
      'ALTER TABLE spine.field_definitions_legacy_081 RENAME CONSTRAINT %I TO %I',
      item.conname, 'fd_legacy_081_' || substr(item.conname, length('field_definitions_') + 1)
    );
  END LOOP;

  FOR item IN
    SELECT indexname
      FROM pg_indexes
     WHERE schemaname = 'spine'
       AND tablename = 'field_definitions_legacy_081'
       AND indexname LIKE 'field\_definitions\_%'
  LOOP
    EXECUTE format(
      'ALTER INDEX spine.%I RENAME TO %I',
      item.indexname, 'fd_legacy_081_' || substr(item.indexname, length('field_definitions_') + 1)
    );
  END LOOP;

  COMMENT ON TABLE spine.field_definitions_legacy_081 IS
    'The 081 field_definitions table, moved aside empty by 114 for Adaptive Spine Base Schema v1. Read by no live code.';

  RAISE NOTICE '114: moved the empty 081 spine.field_definitions to spine.field_definitions_legacy_081';
END $$;
