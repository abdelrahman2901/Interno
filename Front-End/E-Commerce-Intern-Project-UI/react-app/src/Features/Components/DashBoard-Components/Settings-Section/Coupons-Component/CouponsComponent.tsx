import { useEffect, useState } from "react";
import { InternoMicroserviceClient, OrderCouponResponse } from "../../../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config } from "../../../../../Core/Shared/API-URL";
import Add_UpdateCouponModel from "./Models/Add_UpdateCouponModel";
import DeleteCouponModel from "./Models/DeleteCouponModel";
import { getApiErrorMessage } from "../../../../../Core/Shared/getApiErrorMessage";
import ActionBusyOverlay from "../../Shared/ActionBusyOverlay";
export default function CouponsComponent() {
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const [_coupons, setPrivCoupons] = useState<OrderCouponResponse[]>([]);
  const [coupons, setCoupons] = useState<OrderCouponResponse[]>([]);
  const [currentTab, setCurrentTab] = useState<"all" | "active" | "inactive">(
    "all",
  );
  const [selectedCouponID, setSelectedCouponID] = useState<string | null>(null);
  const [isOpenModal, setIsOpenModal] = useState<boolean>(false);
  const [isDeletingCoupon, setIsDeletingCoupon] = useState<boolean>(false);
  const [isBusy, setIsBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState("Processing…");
  const loadCoupons = async () => {
    setBusyLabel("Loading coupons…");
    setIsBusy(true);
    try {
      const response = await Client.orderCouponGET();
      if (response.isSuccess) {
        setCoupons(response.data!);
        setPrivCoupons(response.data!);
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };
  const DeleteCoupon = async () => {
    setBusyLabel("Deleting coupon…");
    setIsBusy(true);
    try {
      const response = await Client.deleteCoupon(selectedCouponID!);
      if (response.isSuccess) {
        await loadCoupons();
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };

  useEffect(() => {
    if (coupons.length === 0) {
      loadCoupons();
    }
  }, []);

  function extractCouponID(CityID: string) {
    return `Coupon-${CityID.slice(0, 3)}`;
  }
  function toggleModal() {
    setIsOpenModal(!isOpenModal);
  }
  function onDeleteResultActionEvent(result: boolean) {
    if (result) {
      DeleteCoupon();
    }
    setIsDeletingCoupon(false);
  }

  function ReloadCoupons() {
    setSelectedCouponID(null);
    loadCoupons();
  }
  async function ToggleCouponActivation(CouponID: string) {
    setBusyLabel("Updating coupon…");
    setIsBusy(true);
    try {
      const response = await Client.updateCouponActivation(CouponID);
      if (response.isSuccess) {
        await loadCoupons();
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  }
  function EditCoupon(couponID: string) {
    setSelectedCouponID(couponID);
    console.log(couponID);
    console.log(selectedCouponID);
    toggleModal();
  }
  function filter(status: "all" | "active" | "inactive") {
    setCurrentTab(status);

    console.log(currentTab);
    console.log(status);

    switch (status) {
      case "all": {
        setCoupons(_coupons);
        return;
      }
      case "active": {
        setCoupons(_coupons.slice().filter((r) => r.isActive));
        return;
      }
      case "inactive": {
        setCoupons(_coupons.slice().filter((r) => !r.isActive));
        return;
      }
    }
  }
  return (
    <>
      <main className="main-content dashboard-busy-host">
        <ActionBusyOverlay show={isBusy} label={busyLabel} />
        <header className="top-header">
          <h2>Coupons Management</h2>
          <button
            className="btn-primary"
            onClick={toggleModal}
            disabled={isBusy}
          >
            + Add New Coupon
          </button>
        </header>

        <div className="content-section">
          <div className="filter-bar">
            <div className="Coupon-filter-tabs">
              <button
                className={`Coupon-filter-tab ${currentTab === "all" ? "active" : ""}`}
                onClick={() => {
                  // setCurrentTab("all");
                  filter("all");
                }}
              >
                All Coupons
              </button>
              <button
                className={`Coupon-filter-tab ${currentTab === "active" ? "active" : ""}`}
                onClick={() => {
                  // setCurrentTab("active");
                  filter("active");
                }}
              >
                Active
              </button>
              <button
                className={`Coupon-filter-tab ${currentTab === "inactive" ? "active" : ""}`}
                onClick={() => {
                  // setCurrentTab("inactive");
                  filter("inactive");
                }}
              >
                Inactive
              </button>
            </div>
          </div>

          <div className="table-container">
            <table className="data-table" id="couponsTable">
              <thead>
                <tr>
                  <th>Coupon ID</th>
                  <th>Coupon Code</th>
                  <th>Discount</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {coupons.map((coupon) => (
                  <tr key={coupon.orderCouponID}>
                    <td>
                      <span className="id-badge">
                        {extractCouponID(coupon.orderCouponID!)}
                      </span>
                    </td>
                    <td>
                      <span className="coupon-code">{coupon.couponCode}</span>
                    </td>
                    <td>
                      <span className="discount-badge">
                        {coupon.discount}
                        {coupon.discountType === "Percentage" ? "%" : "$"}
                      </span>
                    </td>
                    <td>
                      <span className="type-badge"> {coupon.discountType}</span>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${coupon.isActive ? "active" : "inactive"}`}
                      >
                        {coupon.isActive ? "Active" : "inActive"}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn-icon btn-toggle"
                        title="Toggle Status"
                        onClick={() =>
                          ToggleCouponActivation(coupon.orderCouponID!)
                        }
                      >
                        🔄
                      </button>
                      <button
                        className="btn-icon btn-edit"
                        title="Edit"
                        onClick={() => EditCoupon(coupon.orderCouponID!)}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn-icon btn-delete"
                        title="Delete"
                        onClick={() => {
                          setSelectedCouponID(coupon.orderCouponID!);
                          setIsDeletingCoupon(true);
                        }}
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {coupons.length === 0 && (
              <div className="empty-state">
                <div className="empty-icon">🎟️</div>
                <h3>No Coupons Found</h3>
                <p>Create your first coupon to offer discounts</p>
                <button className="btn-primary" onClick={toggleModal}>
                  Add Coupon
                </button>
              </div>
            )}
          </div>
        </div>
      </main>

      {isOpenModal && (
        <Add_UpdateCouponModel
          onReloadCoupons={ReloadCoupons}
          CouponIDProps={selectedCouponID}
          onClose={toggleModal}
        />
      )}

      {isDeletingCoupon && (
        <DeleteCouponModel onResultAction={onDeleteResultActionEvent} />
      )}
    </>
  );
}
