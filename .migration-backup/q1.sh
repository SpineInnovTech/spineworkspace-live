#!/bin/bash
psql "${DATABASE_URL_UNPOOLED:-${DATABASE_URL:?set DATABASE_URL_UNPOOLED or DATABASE_URL}}" -c "SELECT column_name, data_type FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'spine_entities' AND column_name IN ('canonical_fields', 'field_resolutions', 'mapping_version_id', 'mapping_version_hash') ORDER BY column_name;"
