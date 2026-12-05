import { useEffect, useState } from "react";
import {
  InternoMicroserviceClient,
  OrderDetails,
} from "../../../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import {
  API,
  config,
  getProductImageUrl,
} from "../../../../../Core/Shared/API-URL";
import { getApiErrorMessage } from "../../../../../Core/Shared/getApiErrorMessage";
import ActionBusyOverlay from "../../Shared/ActionBusyOverlay";
import { startLenis, stopLenis } from "../../../../../hooks/useLenis";
import "./OrderDetails.css";

type props = {
  orderIDProps: string | null;
  onClose: () => void;
};

export default function OrderDetailsModal({ orderIDProps, onClose }: props) {
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const [orderDetails, setOrderDetails] = useState<OrderDetails>(
    new OrderDetails(),
  );
  const [isLoading, setIsLoading] = useState(!!orderIDProps);

  const loadOrder = async () => {
    setIsLoading(true);
    try {
      const response = await Client.getOrder(orderIDProps!);
      if (response.data && response.isSuccess) {
        setOrderDetails(response.data);
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    stopLenis();
    return () => startLenis();
  }, []);

  useEffect(() => {
    if (orderIDProps) {
      loadOrder();
    } else {
      setIsLoading(false);
    }
  }, [orderIDProps]);

  function extractDate(orderdate?: Date | string) {
    const date = new Date(orderdate ?? Date.now());
    return `${date.toLocaleString("Default", { month: "short" })}  ${date.getDate()},${date.getFullYear()}`;
  }

  function extractDateTime(orderdate?: Date | string) {
    const date = new Date(orderdate ?? Date.now());
    return date.toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  }

  return (
    <div className="order-details-modal" data-lenis-prevent>
      <div className="order-details-modal-panel">
        <ActionBusyOverlay show={isLoading} label="Loading order…" />
        <div className="order-details-modal-header">
          <h3>
            Order Details - <span>#{orderDetails.orderNumber}</span>
          </h3>
          <button
            type="button"
            className="order-details-modal-close"
            onClick={onClose}
            aria-label="Close order details"
          >
            &times;
          </button>
        </div>
        <div className="order-details-modal-body">
          <div className="order-details-info-grid">
            <div className="order-details-info-card">
              <h4>Customer Information</h4>
              <p>
                <strong>Name:</strong>
                <span>{orderDetails.userName}</span>
              </p>
              <p>
                <strong>Email:</strong>
                <span>{orderDetails.userEmail}</span>
              </p>
            </div>
            <div className="order-details-info-card">
              <h4>Order Information</h4>
              <p>
                <strong>Order Date:</strong>
                <span>
                  {extractDate(orderDetails.orderDate)}{" "}
                  {extractDateTime(orderDetails.orderDate)}
                </span>
              </p>
              <p>
                <strong>Payment Method:</strong>
                <span>{orderDetails.paymentMethod}</span>
              </p>
              <p>
                <strong>Status:</strong>
                <span
                  className={`order-details-status-badge ${orderDetails.orderStatus?.toLowerCase()}`}
                >
                  {orderDetails.orderStatus}
                </span>
              </p>
            </div>
            <div className="order-details-info-card">
              <h4>Shipping Address</h4>
              <p>
                {orderDetails.address?.addressLabel}
                <br />
                {orderDetails.address?.mainAddress}
                <br />
                {orderDetails.address?.cityName} -{" "}
                {orderDetails.address?.areaName}
                <br />
                {orderDetails.address?.backUpPhoneNumber &&
                  orderDetails.address.backUpPhoneNumber}
              </p>
            </div>
          </div>

          <div className="order-details-items-section">
            <h4>Order Items</h4>
            <table className="order-details-items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Price</th>
                  <th>Quantity</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {orderDetails.orderItems?.map((orderItem) => (
                  <tr key={orderItem.orderItemID}>
                    <td>
                      <div className="order-details-item-info">
                        <img
                          src={getProductImageUrl(
                            orderItem.product?.productID ??
                              orderItem.product?.productImageUrl,
                          )}
                          alt="Product"
                        />
                        <div>
                          <strong>{orderItem.product?.productName}</strong>
                          <small>
                            Size: {orderItem.product?.sizeName?.slice(0, 1)},
                            Color: {orderItem.product?.colorName}
                          </small>
                        </div>
                      </div>
                    </td>
                    <td>
                      $
                      {orderItem.product?.salePrice !== 0
                        ? orderItem.product?.salePrice
                        : orderItem.product?.price}
                    </td>
                    <td>{orderItem.quantity}</td>
                    <td>
                      <strong>
                        $
                        {(((orderItem.product?.salePrice !== 0
                          ? orderItem.product?.salePrice
                          : orderItem.product?.price) ?? 0) *
                          ((orderItem.quantity ?? 0))).toFixed(2)}
                      </strong>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="order-details-summary">
            <div className="order-details-summary-row">
              <span>Subtotal:</span>
              <strong>${orderDetails.subtotal}</strong>
            </div>
            <div className="order-details-summary-row">
              <span>Shipping:</span>
              <strong>${orderDetails.shippingCosts?.shippingCost}</strong>
            </div>
            <div className="order-details-summary-row order-details-summary-row--total">
              <span>Total:</span>
              <strong>${orderDetails.totalAmount?.toFixed(2)}</strong>
            </div>
          </div>
        </div>
        <div className="order-details-modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Close
          </button>
          <button type="button" className="btn-primary">
            Print Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
