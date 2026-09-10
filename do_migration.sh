#!/bin/bash
DB=$(cat .db_url)
psql "$DB" -f create_kpi_signal_links.sql
