"use client";

import { ProjectionRecordList } from "@/components/projections/projection-record-list";

export function SystemsView() {
  return <ProjectionRecordList label="Systems" />;
}

export function IncidentsView() {
  return <ProjectionRecordList label="Incidents" />;
}

export function VulnerabilitiesView() {
  return <ProjectionRecordList label="Vulnerabilities" />;
}

export function CertificatesView() {
  return <ProjectionRecordList label="Certificates" />;
}

export function LicensesView() {
  return <ProjectionRecordList label="Licenses" />;
}
