const createAuditLog = async (client, { userId, action, entityType, entityId, oldValues, newValues, ipAddress, userAgent }) => {
  try {
    await client.query(
      `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, old_values, new_values, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
      [
        userId,
        action,
        entityType,
        entityId,
        oldValues ? JSON.stringify(oldValues) : null,
        newValues ? JSON.stringify(newValues) : null,
        ipAddress,
        userAgent
      ]
    );
  } catch (error) {
    console.error('Audit log error:', error);
    // Don't throw - audit log failure shouldn't break the main operation
  }
};

module.exports = { createAuditLog };
