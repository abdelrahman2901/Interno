import { useEffect, useState } from "react";
import { DeleteModel } from "../Shared/Model/DeleteModel";
import {
  InternoMicroserviceClient,
  ProductDetails_vw,
} from "../../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import {
  API,
  config,
  getProductImageUrl,
} from "../../../../Core/Shared/API-URL";
import ProductModel from "./Model/ProductModel";
import ActionBusyOverlay from "../Shared/ActionBusyOverlay";
import { getApiErrorMessage } from "../../../../Core/Shared/getApiErrorMessage";

const PAGE_SIZE = 10;
const PAGE_WINDOW = 5;

export default function ProductDashBoardSection() {
  const [UpdateProduct, SetUpdateProduct] = useState<string | null>(null);
  const [isAddingProduct, SetIsAddingProduct] = useState<boolean>(false);
  const [isDeleteingProduct, SetIsDeletingingProduct] =
    useState<boolean>(false);
  const [CurrentProductToDelete, SetCurrentProductToDelete] =
    useState<string>("");
  const [isBusy, setIsBusy] = useState(false);
  const [busyLabel, setBusyLabel] = useState("Loading products…");
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const [Products, SetProducts] = useState<ProductDetails_vw[]>([]);
  const [pageNumber, setPageNumber] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [hasPreviousPage, setHasPreviousPage] = useState(false);

  const loadProducts = async (page = pageNumber) => {
    setBusyLabel("Loading products…");
    setIsBusy(true);
    try {
      const response = await Client.filterProducts(
        page,
        PAGE_SIZE,
        undefined,
        undefined,
        undefined,
        undefined,
        0,
        undefined,
      );
      if (response.isSuccess && response.data) {
        const data = response.data;
        SetProducts(data.products ?? []);
        setTotalPages(data.totalPages || 1);
        setHasNextPage(!!data.hasNextPage);
        setHasPreviousPage(!!data.hasPreviousPage);
        setPageNumber(data.currentPage || page);
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };

  useEffect(() => {
    loadProducts(1);
  }, []);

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
    loadProducts(next);
  }

  function deleteProduct(ProductID: string) {
    const deleteProduct_Req = async () => {
      setBusyLabel("Deleting product…");
      setIsBusy(true);
      try {
        const response = await Client.productDELETE(ProductID);
        console.log(response);
        if (response.isSuccess) {
          await loadProducts(pageNumber);
        }
      } finally {
        setIsBusy(false);
      }
    };
    deleteProduct_Req();
  }

  function onDeleteProductEvent(value: Boolean) {
    SetIsDeletingingProduct(false);
    if (value) {
      deleteProduct(CurrentProductToDelete);
    }
  }

  return (
    <>
      <div className="dashboard-busy-host">
        <ActionBusyOverlay show={isBusy} label={busyLabel} />
        <div className="section-header">
          <h3>Manage Products</h3>
          <button
            className="btn-primary"
            id="addProductBtn"
            onClick={() => SetIsAddingProduct(true)}
            disabled={isBusy}
          >
            + Add Product
          </button>
        </div>

        <div className="products-table-wrapper">
          <table className="products-table" id="productsTable">
            <thead>
              <tr>
                <th>Image</th>
                <th>Name</th>
                <th>Category</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Size</th>
                <th>Color</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="productsTableBody">
              {Products.map((product) => (
                <tr key={product.productID}>
                  <td>
                    <img
                      src={getProductImageUrl(
                        product.productID ?? product.productImageUrl,
                      )}
                      alt={product.productName}
                      className="product-image"
                    />
                  </td>
                  <td>
                    <strong>{product.productName}</strong>
                  </td>
                  <td>{product.categoryName}</td>
                  <td>
                    <strong>
                      $
                      {product.salePrice
                        ? product.salePrice.toFixed(2)
                        : product.price?.toFixed(2)}
                    </strong>

                    {product.salePrice !== null && product.salePrice !== 0 && (
                      <span className="sale">
                        <br /> {product.price?.toFixed(2)}
                      </span>
                    )}
                  </td>
                  <td>{product.stock}</td>
                  <td>{product.sizeName}</td>
                  <td>{product.colorName}</td>
                  <td>
                    <div className="table-actions">
                      <button
                        className="action-btn edit"
                        onClick={() => {
                          SetIsAddingProduct(true);
                          SetUpdateProduct(product.productID!);
                        }}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="action-btn delete"
                        onClick={() => {
                          SetCurrentProductToDelete(product.productID!);
                          SetIsDeletingingProduct(true);
                        }}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </div>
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

        {isAddingProduct && (
          <ProductModel
            onClose={() => {
              SetUpdateProduct(null);
              SetIsAddingProduct(false);
            }}
            onAddUpdateProduct={() => loadProducts(pageNumber)}
            ProductProps={UpdateProduct}
          />
        )}
        {isDeleteingProduct && (
          <DeleteModel onDeleteConfirm={onDeleteProductEvent} />
        )}
      </div>
    </>
  );
}
