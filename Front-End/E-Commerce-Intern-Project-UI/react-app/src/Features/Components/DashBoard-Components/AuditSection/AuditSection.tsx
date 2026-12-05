import React, { useEffect, useState } from "react";
import { actionTypes } from "./Arrays/ActionTypesArr";
import { entityNames } from "./Arrays/EntityNamesArr";
import {
  AuditMicroserviceClient,
  AuditResponse,
} from "../../../../Core/API/Audit-Microservice-Client/Audit-Microservice-Client";
import { API, config } from "../../../../Core/Shared/API-URL";
import { getApiErrorMessage } from "../../../../Core/Shared/getApiErrorMessage";
import ActionBusyOverlay from "../Shared/ActionBusyOverlay";

const PAGE_SIZE = 10;
const PAGE_WINDOW = 5;

export default function AuditSection() {
  const [audits, setAudits] = useState<AuditResponse[]>([]);
  const [fromDate, setFromDate] = useState<string>("");
  const [toDate, setToDate] = useState<string>("");
  const [currentActionType, setCurrentActionType] = useState<string>("All");
  const [currentEntityName, setCurrentEntityName] = useState<string>("All");
  const [isBusy, setIsBusy] = useState(false);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  const Client = new AuditMicroserviceClient(config.gatewayUrl, API);

  const loadAudits = async (page = pageNumber) => {
    setIsBusy(true);
    try {
      const response = await Client.getAllAudit(page, PAGE_SIZE);
      if (response.isSuccess && response.data) {
        const paged = response.data;
        const items = paged.items ?? [];
        setAudits(items);
        setTotalCount(paged.totalCount ?? items.length);
        setTotalPages(paged.totalPages || 1);
        setHasNextPage(!!paged.hasNextPage);
        setHasPreviousPage(!!paged.hasPreviousPage);
        setPageNumber(paged.currentPage || page);
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };

  useEffect(() => {
    loadAudits(1);
  }, []);

  function extractDate(orderdate: Date) {
    return `${orderdate.toLocaleString("Default", { month: "short" })}  ${orderdate.getDate()},${orderdate.getFullYear()}`;
  }
  function extractDateTime(orderdate: Date) {
    return orderdate.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  const filteredAudits = audits.filter((audit) => {
    if (
      currentActionType !== "All" &&
      audit.actionType !== currentActionType
    ) {
      return false;
    }
    if (
      currentEntityName !== "All" &&
      audit.entityName?.toLowerCase() !== currentEntityName.toLowerCase()
    ) {
      return false;
    }
    if (fromDate || toDate) {
      const created = new Date(audit.createdAt!).getTime();
      if (fromDate && created < new Date(fromDate).getTime()) return false;
      if (toDate && created > new Date(toDate).getTime()) return false;
    }
    return true;
  });

  function ClearFilters() {
    setFromDate("");
    setToDate("");
    setCurrentActionType("All");
    setCurrentEntityName("All");
  }

  const windowStart =
    Math.floor((pageNumber - 1) / PAGE_WINDOW) * PAGE_WINDOW + 1;
  const windowEnd = Math.min(windowStart + PAGE_WINDOW - 1, totalPages);
  const visiblePages = Array.from(
    { length: Math.max(0, windowEnd - windowStart + 1) },
    (_, i) => windowStart + i,
  );
  const hasPrevWindow = windowStart > 1;
  const hasNextWindow = windowEnd < totalPages;

  function goToPage(page: number) {
    const next = Math.min(totalPages, Math.max(1, page));
    setPageNumber(next);
    loadAudits(next);
  }

  return (
    <>
      <main className="main-content dashboard-busy-host">
        <ActionBusyOverlay show={isBusy} label="Loading audit logs…" />
        <header className="top-header">
          <h2>Audit Logs</h2>
          <div className="header-actions">
            <button type="button" className="btn-secondary">
              📥 Export Logs
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={() => loadAudits(pageNumber)}
            >
              🔄 Refresh
            </button>
          </div>
        </header>

        <div className="content-section">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon">📋</div>
              <div className="stat-info">
                <h4>Total Actions</h4>
                <p className="stat-value">{totalCount}</p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">✏️</div>
              <div className="stat-info">
                <h4>Updates (page)</h4>
                <p className="stat-value">
                  {audits.filter((r) => r.actionType === "Update").length}
                </p>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon">🗑️</div>
              <div className="stat-info">
                <h4>Deletions (page)</h4>
                <p className="stat-value">
                  {audits.filter((r) => r.actionType === "Delete").length}
                </p>
                <span className="stat-change">Requires attention</span>
              </div>
            </div>
          </div>

          <div className="filter-bar">
            <div className="filter-row">
              <div className="filter-group">
                <label>Action Type:</label>
                <select
                  value={currentActionType}
                  className="filter-select"
                  onChange={(e) => setCurrentActionType(e.currentTarget.value)}
                >
                  <option value="All">All Actions</option>
                  {actionTypes.map((action) => (
                    <option key={action} value={action}>
                      {action}
                    </option>
                  ))}
                </select>
              </div>
              <div className="filter-group">
                <label>Entity Type:</label>
                <select
                  value={currentEntityName}
                  className="filter-select"
                  onChange={(e) => setCurrentEntityName(e.currentTarget.value)}
                >
                  <option value="All">All Entities</option>
                  {entityNames.map((entity) => (
                    <option key={entity} value={entity}>
                      {entity}
                    </option>
                  ))}
                </select>
              </div>
              <div className="filter-group">
                <label>User:</label>
                <select className="filter-select" id="userFilter">
                  <option value="">All Users</option>
                  <option value="admin@gmail.com">Admin User</option>
                </select>
              </div>
              <div className="filter-group">
                <label>Date Range:</label>
                <input
                  type="date"
                  className="date-filter"
                  onChange={(e) => setFromDate(e.currentTarget.value)}
                  value={fromDate}
                />
              </div>
              <div className="filter-group">
                <span className="date-separator">to</span>
                <input
                  type="date"
                  className="date-filter"
                  onChange={(e) => setToDate(e.currentTarget.value)}
                  value={toDate}
                />
              </div>
              <div className="filter-group">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={ClearFilters}
                >
                  Clear
                </button>
              </div>
            </div>
          </div>

          <div className="table-container">
            <table className="audit-table" id="auditTable">
              <thead>
                <tr>
                  <th>Timestamp</th>
                  <th>User</th>
                  <th>Action</th>
                  <th>Entity Type</th>
                  <th>IP Address</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredAudits.map((audit) => (
                  <tr key={audit.auditID ?? `${audit.createdAt}-${audit.entityName}`}>
                    <td>
                      <div className="timestamp">
                        <strong>{extractDate(audit.createdAt!)}</strong>
                        <span>{extractDateTime(audit.createdAt!)}</span>
                      </div>
                    </td>
                    <td>
                      <div className="user-info">{audit.createdByUser}</div>
                    </td>
                    <td>
                      <span className="action-badge update">
                        {audit.actionType}
                      </span>
                    </td>
                    <td>
                      <span className="entity-badge">{audit.entityName}</span>
                    </td>
                    <td>
                      <code className="ip-address">192.168.1.100</code>
                    </td>
                    <td>
                      <button
                        type="button"
                        className="btn-icon btn-view"
                        title="View Full Details"
                      >
                        👁️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                type="button"
                className="page-btn"
                disabled={!hasPreviousPage || pageNumber <= 1 || isBusy}
                onClick={() => goToPage(pageNumber - 1)}
              >
                Previous
              </button>
              <div className="page-numbers">
                {hasPrevWindow && (
                  <button
                    type="button"
                    className="page-dots"
                    onClick={() => goToPage(windowStart - 1)}
                    disabled={isBusy}
                  >
                    ...
                  </button>
                )}
                {visiblePages.map((page) => (
                  <button
                    type="button"
                    key={page}
                    className={`page-num ${page === pageNumber ? "active" : ""}`}
                    onClick={() => goToPage(page)}
                    disabled={isBusy}
                  >
                    {page}
                  </button>
                ))}
                {hasNextWindow && (
                  <button
                    type="button"
                    className="page-dots"
                    onClick={() => goToPage(windowEnd + 1)}
                    disabled={isBusy}
                  >
                    ...
                  </button>
                )}
              </div>
              <button
                type="button"
                className="page-btn"
                disabled={!hasNextPage || pageNumber >= totalPages || isBusy}
                onClick={() => goToPage(pageNumber + 1)}
              >
                Next
              </button>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
