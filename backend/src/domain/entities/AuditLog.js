export class AuditLog {
  constructor(params) {
    this.id = params.id;
    this.userId = params.userId;
    this.role = params.role;
    this.action = params.action;
    this.ip = params.ip;
    this.userAgent = params.userAgent;
    this.metadata = params.metadata ?? {};
    this.createdAt = params.createdAt ?? Date.now();
  }
}

export const AuditActions = {
  LOGIN_SUCCESS: "LOGIN_SUCCESS",
  LOGIN_FAILURE: "LOGIN_FAILURE",
  MFA_VERIFIED: "MFA_VERIFIED",
  MFA_FAILURE: "MFA_FAILURE",
  PROFILE_UPDATED: "PROFILE_UPDATED",
  CONTACT_SUBMITTED: "CONTACT_SUBMITTED",
  BOOKING_CREATED: "BOOKING_CREATED",
  ADMIN_CREATE_ITINERARY: "ADMIN_CREATE_ITINERARY",
  ADMIN_UPDATE_ITINERARY: "ADMIN_UPDATE_ITINERARY",
  ADMIN_CREATE_BLOG: "ADMIN_CREATE_BLOG",
  ADMIN_UPDATE_BLOG: "ADMIN_UPDATE_BLOG",
  ADMIN_CREATE_GUIDE: "ADMIN_CREATE_GUIDE",
  ADMIN_UPDATE_GUIDE: "ADMIN_UPDATE_GUIDE",
  ACCESS_DENIED: "ACCESS_DENIED",
};
