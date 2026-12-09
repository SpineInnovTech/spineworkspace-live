/// <reference types="node" />
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  extractApprovalPlanId,
  extractApprovalPlanIdFromPath,
  extractApprovalPlanIdFromUrl,
  isTestApprovalPlanId,
  isValidApprovalPlanId,
} from '../notificationDeepLink';

describe('notificationDeepLink unit tests', () => {
  describe('isValidApprovalPlanId', () => {
    it('accepts valid plan IDs including boundary lengths and trims whitespace', () => {
      const minPlanId = 'xpl_a';
      const maxPlanId = `xpl_${'a'.repeat(150)}`;

      assert.equal(isValidApprovalPlanId(minPlanId), true);
      assert.equal(isValidApprovalPlanId(maxPlanId), true);
      assert.equal(isValidApprovalPlanId('xpl_deploy-prod_2026-12-09'), true);
      assert.equal(isValidApprovalPlanId('  xpl_trimmed_42  '), true);
      assert.equal(isValidApprovalPlanId('xpl_test_alert_m9x2k'), true);
    });

    it('rejects malformed, out-of-range, or non-string plan IDs', () => {
      const tooLong = `xpl_${'a'.repeat(151)}`;

      for (const value of [
        null,
        undefined,
        '',
        '   ',
        123,
        {},
        [],
        'xpl_',
        tooLong,
        'XPL_uppercase',
        'plan_12345',
        'xpl_has space',
        'xpl_has/slash',
        'xpl_has.dot',
        'xpl_has?query=1',
        'xpl_has#hash',
        'xpl_../traversal',
      ]) {
        assert.equal(
          isValidApprovalPlanId(value),
          false,
          `expected ${JSON.stringify(value)} to be rejected`,
        );
      }
    });
  });

  describe('isTestApprovalPlanId', () => {
    it('matches test approval plan IDs including boundary lengths', () => {
      const maxSuffix = 'a'.repeat(120);

      assert.equal(isTestApprovalPlanId('xpl_test'), true);
      assert.equal(isTestApprovalPlanId('  xpl_test  '), true);
      assert.equal(isTestApprovalPlanId('xpl_test_a'), true);
      assert.equal(isTestApprovalPlanId('xpl_test_alert_m9x2k1a'), true);
      assert.equal(isTestApprovalPlanId(`xpl_test_${maxSuffix}`), true);
    });

    it('rejects non-test, malformed, or over-length plan IDs', () => {
      const tooLongSuffix = 'a'.repeat(121);

      for (const value of [
        null,
        undefined,
        '',
        '   ',
        'xpl_test_',
        'xpl_testing',
        'xpl_prod_123',
        'XPL_TEST',
        `xpl_test_${tooLongSuffix}`,
        'xpl_test_bad/char',
      ]) {
        assert.equal(
          isTestApprovalPlanId(value),
          false,
          `expected ${JSON.stringify(value)} not to match test plan ID`,
        );
      }
    });
  });

  describe('extractApprovalPlanIdFromPath', () => {
    it('extracts plan IDs from valid approval paths with optional slash, query, hash, or whitespace', () => {
      assert.equal(
        extractApprovalPlanIdFromPath('/approval/xpl_critical_42'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromPath('/approval/xpl_critical_42/'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromPath('/approval/xpl_critical_42?source=push&risk=high'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromPath('/approval/xpl_critical_42#effects'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromPath('/approval/xpl_critical_42/?source=push#effects'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromPath('  /approval/xpl_test_alert_abc123  '),
        'xpl_test_alert_abc123',
      );
    });

    it('rejects malformed, nested, or non-approval paths', () => {
      const tooLong = `xpl_${'a'.repeat(151)}`;

      for (const value of [
        null,
        undefined,
        123,
        {},
        '',
        '   ',
        '/approval/',
        '/approval/xpl_',
        `/approval/${tooLong}`,
        '/approval/not_a_plan',
        '/approval/XPL_upper',
        '/approval/xpl_valid/extra',
        '/approval/xpl_valid/approve',
        '/approvals/xpl_valid',
        '/other/approval/xpl_valid',
        'approval/xpl_valid',
        '/approval/xpl_bad%20space',
        '/approval/xpl_bad..dot',
        'spine-mobile://approval/xpl_valid',
      ]) {
        assert.equal(
          extractApprovalPlanIdFromPath(value),
          null,
          `expected path ${JSON.stringify(value)} to be rejected`,
        );
      }
    });
  });

  describe('extractApprovalPlanIdFromUrl', () => {
    it('extracts plan IDs from valid spine-mobile:// URLs', () => {
      assert.equal(
        extractApprovalPlanIdFromUrl('spine-mobile://approval/xpl_critical_42'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromUrl('spine-mobile:///approval/xpl_critical_42'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromUrl('SPINE-MOBILE://approval/xpl_critical_42'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromUrl('spine-mobile://approval/xpl_critical_42/'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromUrl('spine-mobile://approval/xpl_critical_42?source=push'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromUrl('spine-mobile://approval/xpl_critical_42#review'),
        'xpl_critical_42',
      );
      assert.equal(
        extractApprovalPlanIdFromUrl('  spine-mobile://approval/xpl_test_alert_123  '),
        'xpl_test_alert_123',
      );
    });

    it('rejects non-spine-mobile schemes, extra hosts, and malformed URLs', () => {
      const tooLong = `xpl_${'a'.repeat(151)}`;

      for (const value of [
        null,
        undefined,
        123,
        {},
        '',
        '   ',
        '/approval/xpl_valid',
        'https://example.com/approval/xpl_valid',
        'http://spine-mobile/approval/xpl_valid',
        'other-app://approval/xpl_valid',
        'javascript://approval/xpl_valid',
        'spine-mobile://host/approval/xpl_valid',
        'spine-mobile:////approval/xpl_valid',
        'spine-mobile://APPROVAL/xpl_valid',
        'spine-mobile://approval/XPL_upper',
        'spine-mobile://approval/',
        'spine-mobile://approval/xpl_',
        `spine-mobile://approval/${tooLong}`,
        'spine-mobile://approval/bad_id',
        'spine-mobile://approval/xpl_valid/extra',
        'spine-mobile://auth/callback',
      ]) {
        assert.equal(
          extractApprovalPlanIdFromUrl(value),
          null,
          `expected url ${JSON.stringify(value)} to be rejected`,
        );
      }
    });
  });

  describe('extractApprovalPlanId', () => {
    it('extracts planId from server-shaped Gateway approval and test alert payloads', () => {
      const gatewayPayload = {
        type: 'approval_required',
        planId: 'xpl_critical_42',
        risk: 'critical',
        capabilityId: 'deploy.production',
        path: '/approval/xpl_critical_42',
        url: 'spine-mobile://approval/xpl_critical_42',
      };
      assert.equal(extractApprovalPlanId(gatewayPayload), 'xpl_critical_42');

      const testAlertPayload = {
        type: 'approval_required',
        isTest: true,
        planId: 'xpl_test_alert_m9x2k1a',
        risk: 'high',
        capabilityId: 'spine.notifications.test_alert',
        path: '/approval/xpl_test_alert_m9x2k1a',
        url: 'spine-mobile://approval/xpl_test_alert_m9x2k1a',
      };
      assert.equal(
        extractApprovalPlanId(testAlertPayload),
        'xpl_test_alert_m9x2k1a',
      );
    });

    it('extracts from direct planId, falls back to path, then falls back to spine-mobile:// url', () => {
      assert.equal(
        extractApprovalPlanId({
          planId: '  xpl_direct_1  ',
          path: '/approval/xpl_path_2',
          url: 'spine-mobile://approval/xpl_url_3',
        }),
        'xpl_direct_1',
      );

      assert.equal(
        extractApprovalPlanId({
          planId: 'not_valid',
          path: '/approval/xpl_path_2?from=push',
          url: 'spine-mobile://approval/xpl_url_3',
        }),
        'xpl_path_2',
      );

      assert.equal(
        extractApprovalPlanId({
          planId: 42,
          path: '/invalid/xpl_path_2',
          url: 'spine-mobile://approval/xpl_url_3',
        }),
        'xpl_url_3',
      );

      assert.equal(
        extractApprovalPlanId({
          url: 'spine-mobile://approval/xpl_only_url',
        }),
        'xpl_only_url',
      );
    });

    it('returns null for missing, non-object, array, or fully malformed payloads', () => {
      assert.equal(extractApprovalPlanId(null), null);
      assert.equal(extractApprovalPlanId(undefined), null);
      assert.equal(extractApprovalPlanId({}), null);
      assert.equal(
        extractApprovalPlanId([] as unknown as Record<string, unknown>),
        null,
      );
      assert.equal(
        extractApprovalPlanId('xpl_123' as unknown as Record<string, unknown>),
        null,
      );
      assert.equal(
        extractApprovalPlanId({
          planId: 'bad_id',
          path: '/approvals/xpl_123',
          url: 'https://evil.example/approval/xpl_123',
        }),
        null,
      );
      assert.equal(
        extractApprovalPlanId({
          planId: '',
          path: null,
          url: undefined,
        }),
        null,
      );
    });
  });
});
