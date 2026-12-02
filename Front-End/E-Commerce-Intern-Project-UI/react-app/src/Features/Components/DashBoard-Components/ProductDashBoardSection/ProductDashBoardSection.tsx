import { useEffect, useState } from "react";
// import "./ProductDashBoardSection.css";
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

export default function ProductDashBoardSection() {
  const [UpdateProduct, SetUpdateProduct] = useState<string | null>(null);
  const [isAddingProduct, SetIsAddingProduct] = useState<boolean>(false);
  const [isDeleteingProduct, SetIsDeletingingProduct] =
    useState<boolean>(false);
  const [CurrentProductToDelete, SetCurrentProductToDelete] =
    useState<string>("");
  const [isBusy, setIsBusy] = useState(false);
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const [Products, SetProducts] = useState<ProductDetails_vw[]>([]);

  const loadProducts = async () => {
    try {
      const response = await Client.filterProducts(
        1,
        10,
        undefined,
        undefined,
        undefined,
        undefined,
        0,
        undefined,
      );
      if (response.isSuccess) {
        SetProducts(response.data?.products ?? []);
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    }
  };
  useEffect(() => {
    loadProducts();
  }, []);

  function deleteProduct(ProductID: string) {
    const deleteProduct_Req = async () => {
      setIsBusy(true);
      try {
        const response = await Client.productDELETE(ProductID);
        console.log(response);
        if (response.isSuccess) {
          loadProducts();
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
        <ActionBusyOverlay show={isBusy} label="Deleting product…" />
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
                <th>Status</th>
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
                    <span className={"product-status " + "inactive"}>
                      {/* {product.active ? "Active" : "Inactive"} */}
                    </span>
                  </td>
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

        {isAddingProduct && (
          <ProductModel
            onClose={() => {
              SetUpdateProduct(null);
              SetIsAddingProduct(false);
            }}
            onAddUpdateProduct={loadProducts}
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
