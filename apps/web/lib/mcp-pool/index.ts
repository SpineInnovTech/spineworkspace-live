/**
 * MCP Pool - Unified gateway to IW-Spine-Network
 * Exposes Spine-native tool verbs for workbenches
 */

export { MCPPoolClient, createMCPPoolClient, getMCPPoolClient, resetMCPPoolClient } from "./client";

export type {
  SpineQueryRequest,
  SpineQueryResponse,
  SpineSearchRequest,
  SpineSearchResponse,
  MemoryReadRequest,
  MemoryReadResponse,
  MemoryProposeRequest,
  MemoryProposeResponse,
  InboxListRequest,
  InboxListResponse,
  ConnectorsStatusResponse,
  EntityGetRequest,
  EntityGetResponse,
  EmailSendRequest,
  EmailSendResponse,
  RecordUpdateRequest,
  RecordUpdateResponse,
  RecordCreateRequest,
  RecordCreateResponse,
  RecordDeleteRequest,
  RecordDeleteResponse,
  TaskUpdateRequest,
  TaskUpdateResponse,
  ApprovalRespondRequest,
  ApprovalRespondResponse,
  EntityLinkRequest,
  EntityLinkResponse,
  NotificationListRequest,
  NotificationListResponse,
  NotificationMarkReadRequest,
  NotificationMarkReadResponse,
} from "./client";

export {
  useMCPPoolClient,
  useSpineQuery,
  useSpineSearch,
  useMemoryRead,
  useMemoryPropose,
  useInboxList,
  useConnectorsStatus,
  useEntityGet,
  useEmailSend,
  useRecordUpdate,
  useRecordCreate,
  useRecordDelete,
  useTaskUpdate,
  useApprovalRespond,
  useEntityLink,
  useNotificationsList,
  useNotificationsMarkRead,
} from "./hooks";
