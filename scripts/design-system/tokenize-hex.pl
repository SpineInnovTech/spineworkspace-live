#!/usr/bin/env perl
# Deterministic design-system tokenizer: rewrites hardcoded hex literals in
# app sources to the foundation tokens in
# packages/design-system/src/foundation/tokens.css.
#
# usage: tokenize-hex.pl <web|marketing> <full|brackets> file...
#   full     — replace every mapped hex literal (component sources)
#   brackets — only replace hex literals inside Tailwind arbitrary values
#              `[#xxxxxx]` (test expectations), so data fixtures stay literal.
use strict;
use warnings;

my $mode  = shift @ARGV or die "mode required";
my $scope = shift @ARGV or die "scope required";

my %web = (
  '032d60' => 'var(--iw-navy)',
  '082b5e' => 'var(--iw-navy)',
  'e8e8e9' => 'var(--iw-border)',
  'e2e8f0' => 'var(--iw-border)',
  'cbd5e1' => 'var(--iw-border-strong)',
  '0176d3' => 'var(--iw-primary)',
  '006fe8' => 'var(--iw-primary)',
  '0b5cab' => 'var(--iw-primary-hover)',
  '0162b1' => 'var(--iw-primary-hover)',
  '1ba784' => 'var(--iw-spine)',
  '5c6f84' => 'var(--iw-text-muted)',
  '64748b' => 'var(--iw-text-muted)',
  '6b7c93' => 'var(--iw-text-muted)',
  '475569' => 'var(--iw-text-secondary)',
  '04844b' => 'var(--iw-success)',
  'd0e4fa' => 'var(--iw-border-accent)',
  'bae0ff' => 'var(--iw-border-accent)',
  'cbe5fa' => 'var(--iw-border-accent)',
  'eaf4ff' => 'var(--iw-primary-soft)',
  'f0f7ff' => 'var(--iw-primary-soft)',
  'ebf7ff' => 'var(--iw-primary-soft)',
  'f3f6f9' => 'var(--iw-bg-primary)',
  'f8fafc' => 'var(--iw-bg-primary)',
  'f1f5f9' => 'var(--iw-bg-sunken)',
  'ceead6' => 'var(--iw-success-fill)',
  'e6f4ea' => 'var(--iw-success-fill)',
  'f6fcf8' => 'var(--iw-success-fill)',
  '92400e' => 'var(--iw-warning-text)',
  'fef3c7' => 'var(--iw-warning-fill)',
);

# Legacy marketing palette (#006FE8 / #082B5E family) -> product tokens.
my %marketing = (
  '082b5e' => 'var(--iw-navy)',
  '032d60' => 'var(--iw-navy)',
  '122d4c' => 'var(--iw-navy)',
  '006fe8' => 'var(--iw-primary)',
  '0055b8' => 'var(--iw-primary-hover)',
  '0062cc' => 'var(--iw-primary-hover)',
  '00489e' => 'var(--iw-primary-hover)',
  '4e607a' => 'var(--iw-text-secondary)',
  '3a506b' => 'var(--iw-text-secondary)',
  '315775' => 'var(--iw-text-secondary)',
  '526479' => 'var(--iw-text-muted)',
  '577592' => 'var(--iw-text-muted)',
  '596f89' => 'var(--iw-text-muted)',
  'd6e8f8' => 'var(--iw-border-accent)',
  'cbe5fa' => 'var(--iw-border-accent)',
  'bbddf8' => 'var(--iw-border-accent)',
  'c5d8ec' => 'var(--iw-border-accent)',
  'cce3f5' => 'var(--iw-border-accent)',
  '96c7f2' => 'var(--iw-border-accent)',
  'd9e4ef' => 'var(--iw-border)',
  'dce6f1' => 'var(--iw-border)',
  'e0e8f1' => 'var(--iw-border)',
  'ebf7ff' => 'var(--iw-ice)',
  'f0f8ff' => 'var(--iw-ice)',
  'e6f2fc' => 'var(--iw-ice)',
  'f8fbff' => 'var(--iw-ice)',
  'f4faff' => 'var(--iw-ice)',
  'f4f9fd' => 'var(--iw-ice)',
  '208050' => 'var(--iw-success)',
);

my %map = $mode eq 'web' ? %web : %marketing;
# Navy used as *text* becomes the adaptive text-primary token.
my %text_primary = map { $_ => 1 } qw(032d60 082b5e);

local $/;
my $changed = 0;
for my $file (@ARGV) {
  open my $in, '<', $file or die "$file: $!";
  my $src = <$in>;
  close $in;
  my $out = $src;

  $out =~ s/\btext-\[#([0-9a-fA-F]{6})\]/
    exists $text_primary{lc $1} ? 'text-[var(--iw-text-primary)]' : "text-[#$1]"/ge;

  if ($scope eq 'full') {
    $out =~ s/#([0-9a-fA-F]{6})(?![0-9a-fA-F])/
      exists $map{lc $1} ? $map{lc $1} : "#$1"/ge;
  } else {
    $out =~ s/\[#([0-9a-fA-F]{6})\]/
      exists $map{lc $1} ? "[$map{lc $1}]" : "[#$1]"/ge;
  }

  if ($out ne $src) {
    open my $o, '>', $file or die "$file: $!";
    print $o $out;
    close $o;
    $changed++;
  }
}
print "$mode/$scope: $changed file(s) updated\n";
