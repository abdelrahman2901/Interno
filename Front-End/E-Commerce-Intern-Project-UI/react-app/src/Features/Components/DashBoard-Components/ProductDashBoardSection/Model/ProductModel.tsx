import React, { useEffect, useState } from "react";
import "../../Shared/css/Model.css";
import {
  CategoryResponse,
  ColorResponse,
  FileParameter,
  InternoMicroserviceClient,
  SizeResponse,
  SubCategoryResponse,
} from "../../../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config } from "../../../../../Core/Shared/API-URL";
import { getApiErrorMessage } from "../../../../../Core/Shared/getApiErrorMessage";
import { useAuth } from "../../../../../Core/Services/AuthServices/AuthProvider";
import ActionBusyOverlay from "../../Shared/ActionBusyOverlay";
import { startLenis, stopLenis } from "../../../../../hooks/useLenis";

type props = {
  onClose: () => void;
  onAddUpdateProduct: () => void;
  ProductProps: string | null;
};

type ProductFormState = {
  productID?: string;
  productName: string;
  parentCategoryID: string;
  categoryID: string;
  colorID: string;
  sizeID: string;
  price: string;
  salePrice: string;
  stock: string;
  active: boolean;
};

const emptyForm = (): ProductFormState => ({
  productName: "",
  parentCategoryID: "",
  categoryID: "",
  colorID: "",
  sizeID: "",
  price: "",
  salePrice: "",
  stock: "",
  active: true,
});

export default function ProductModel({
  onClose,
  onAddUpdateProduct,
  ProductProps,
}: props) {
  const { user } = useAuth();
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const [categories, setCategories] = useState<SubCategoryResponse[]>([]);
  const [subcategories, setSubCategories] = useState<CategoryResponse[]>([]);
  const [form, setForm] = useState<ProductFormState>(emptyForm());
  const [colors, setColors] = useState<ColorResponse[]>([]);
  const [sizes, setSizes] = useState<SizeResponse[]>([]);
  const [colorHex, setColorHex] = useState("#000000");
  const [hasPickedColor, setHasPickedColor] = useState(false);
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(!!ProductProps);
  const [isSaving, setIsSaving] = useState(false);
  const [errors, setErrors] = useState({
    productName: "",
    parentCategory: "",
    categoryID: "",
    color: "",
    sizeID: "",
    price: "",
    salePrice: "",
    stock: "",
    productImage: "",
  });

  useEffect(() => {
    stopLenis();
    return () => startLenis();
  }, []);

  function toColorInputValue(hex?: string | null) {
    if (!hex) return "#000000";
    let value = hex.trim();
    if (!value.startsWith("#")) value = `#${value}`;
    if (value.length === 4) {
      value = `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
    }
    return /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#000000";
  }

  useEffect(() => {
    const bootstrap = async () => {
      try {
        const [colorsRes, sizesRes, catsRes] = await Promise.all([
          Client.getAllColors(),
          Client.getAllSizes(),
          Client.getCategoriesWithSubCat(),
        ]);
        if (colorsRes.data) setColors(colorsRes.data);
        if (sizesRes.data) setSizes(sizesRes.data);
        if (catsRes.data) setCategories(catsRes.data);

        if (ProductProps) {
          setIsLoading(true);
          const productRes = await Client.productDetailsVW2(ProductProps);
          if (productRes.isSuccess && productRes.data) {
            const p = productRes.data;
            const parent =
              catsRes.data?.find(
                (c) =>
                  c.categoryName?.toLowerCase() ===
                  p.parentCategoryName?.toLowerCase(),
              ) ??
              catsRes.data?.find((c) =>
                c.subCategories?.some(
                  (s) =>
                    s.categoryName?.toLowerCase() ===
                    p.categoryName?.toLowerCase(),
                ),
              );
            const sub =
              parent?.subCategories?.find(
                (s) =>
                  s.categoryName?.toLowerCase() ===
                  p.categoryName?.toLowerCase(),
              ) ?? undefined;
            const size = sizesRes.data?.find(
              (s) => s.sizeName?.toLowerCase() === p.sizeName?.toLowerCase(),
            );
            const color = colorsRes.data?.find(
              (c) => c.colorName?.toLowerCase() === p.colorName?.toLowerCase(),
            );

            if (parent?.subCategories) {
              setSubCategories(parent.subCategories);
            }
            if (color?.colorHexCode) {
              setColorHex(toColorInputValue(color.colorHexCode));
              setHasPickedColor(true);
            }

            setForm({
              productID: p.productID,
              productName: p.productName ?? "",
              parentCategoryID: parent?.categoryID ?? "",
              categoryID: sub?.categoryID ?? "",
              colorID: color?.colorID ?? "",
              sizeID: size?.sizeID ?? "",
              price: p.price != null ? String(p.price) : "",
              salePrice: p.salePrice != null ? String(p.salePrice) : "0",
              stock: p.stock != null ? String(p.stock) : "",
              active: true,
            });
          }
        }
      } catch (err) {
        console.error(getApiErrorMessage(err));
      } finally {
        setIsLoading(false);
      }
    };
    bootstrap();
  }, [ProductProps]);

  function SelectCat(e: React.ChangeEvent<HTMLSelectElement>) {
    const parentID = e.target.value;
    const subCats =
      categories.find((i) => i.categoryID === parentID)?.subCategories ?? [];
    setSubCategories(subCats);
    setForm((prev) => ({
      ...prev,
      parentCategoryID: parentID,
      categoryID: "",
    }));
  }

  function isProductValid(
    productName: string,
    categoryID: string,
    colorID: string | null,
    sizeID: string,
    price: number,
    salePriceValue: string,
    salePrice: number,
    stockValue: string,
    stock: number,
    productImage: FileParameter | undefined,
  ) {
    const hasColor = !!colorID || hasPickedColor;
    const nextErrors = {
      productName: productName ? "" : "Product Name Cant Be Empty",
      parentCategory: form.parentCategoryID ? "" : "Category Cant Be Empty",
      categoryID: categoryID ? "" : "Sub Category Cant Be Empty",
      color: hasColor ? "" : "Color Cant Be Empty",
      sizeID: sizeID ? "" : "Size Cant Be Empty",
      price: price > 0 ? "" : "Price Must Be Greater Than 0",
      salePrice:
        salePriceValue !== "" && !Number.isNaN(salePrice) && salePrice >= 0
          ? ""
          : "Sale Price Cant Be Empty",
      stock:
        stockValue !== "" && !Number.isNaN(stock) && stock >= 0
          ? ""
          : "Stock Cant Be Empty",
      productImage:
        form.productID || productImage ? "" : "Product Image Cant Be Empty",
    };
    setErrors(nextErrors);
    return !Object.values(nextErrors).some((message) => message);
  }

  function OnSubmitProduct(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isLoading || isSaving) return;
    setIsFormSubmitted(true);
    const formData = new FormData(e.currentTarget);

    const imageFile = formData.get("productImage") as File;
    const productImage: FileParameter | undefined =
      imageFile && imageFile.size > 0
        ? { data: imageFile, fileName: imageFile.name }
        : undefined;
    const productName =
      (formData.get("productName") as string)?.trim() ?? form.productName;
    const categoryID = (formData.get("productCategoryID") as string) || form.categoryID;
    const price = Number(formData.get("productPrice") as string);
    const salePriceValue = formData.get("SalePrice") as string;
    const salePrice = Number(salePriceValue);
    const sizeID = (formData.get("ProductSizeID") as string) || form.sizeID;
    const selectedColorID = (formData.get("productColorID") as string) || form.colorID;
    const colorID = selectedColorID || null;
    const colorHexCode = selectedColorID ? null : colorHex;
    const stockValue = formData.get("Stock") as string;
    const stock = Number(stockValue);
    const active = formData.get("productActive") === "on";

    if (
      !isProductValid(
        productName,
        categoryID,
        colorID,
        sizeID,
        price,
        salePriceValue,
        salePrice,
        stockValue,
        stock,
        productImage,
      )
    ) {
      return;
    }

    const actorID = user?.userID;
    if (!actorID) {
      console.error("Missing actor ID");
      return;
    }

    const saveProduct = async () => {
      setIsSaving(true);
      try {
        const response = form.productID
          ? await Client.productPUT(
              actorID,
              form.productID,
              productName,
              categoryID,
              price,
              sizeID,
              colorID,
              colorHexCode,
              salePrice,
              stock,
              active,
              productImage,
            )
          : await Client.productPOST(
              actorID,
              productName,
              categoryID,
              price,
              salePrice,
              sizeID,
              colorID,
              colorHexCode,
              stock,
              active,
              productImage,
            );
        if (response.isSuccess) {
          onAddUpdateProduct();
          onClose();
        }
      } catch (err) {
        console.error(getApiErrorMessage(err));
      } finally {
        setIsSaving(false);
      }
    };
    saveProduct();
  }

  return (
    <div className="Custom-modal" data-lenis-prevent>
      <div className="Custom-modal-content Custom-modal-large">
        <ActionBusyOverlay
          show={isLoading || isSaving}
          label={isSaving ? "Saving product…" : "Loading product…"}
        />
        <div className="Custom-modal-header">
          <h3>{ProductProps ? "Edit Product" : "Add Product"}</h3>
          <button type="button" className="close-btn" onClick={onClose}>
            &times;
          </button>
        </div>
        <form onSubmit={OnSubmitProduct} noValidate>
          <div className="Custom-modal-body">
            <div className="Custom-form-row">
              <div className="Custom-form-group">
                <label>Product Name *</label>
                <input
                  value={form.productName}
                  type="text"
                  name="productName"
                  placeholder="e.g., Linen Wrap Dress"
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      productName: e.target.value,
                    }));
                    setErrors((prev) => ({ ...prev, productName: "" }));
                  }}
                  disabled={isLoading || isSaving}
                />
                <span className="error">
                  {isFormSubmitted ? errors.productName : ""}
                </span>
              </div>

              <div className="Custom-form-group">
                <label>Category *</label>
                <select
                  onChange={(e) => {
                    SelectCat(e);
                    setErrors((prev) => ({
                      ...prev,
                      parentCategory: "",
                      categoryID: "",
                    }));
                  }}
                  value={form.parentCategoryID}
                  disabled={isLoading || isSaving}
                >
                  <option value="">Select Category</option>
                  {categories.map((cat) => (
                    <option key={cat.categoryID} value={cat.categoryID}>
                      {cat.categoryName}
                    </option>
                  ))}
                </select>
                <span className="error">
                  {isFormSubmitted ? errors.parentCategory : ""}
                </span>
              </div>
              <div className="Custom-form-group">
                <label>Sub Category *</label>
                <select
                  name="productCategoryID"
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      categoryID: e.target.value,
                    }));
                    setErrors((prev) => ({ ...prev, categoryID: "" }));
                  }}
                  value={form.categoryID}
                  disabled={isLoading || isSaving}
                >
                  <option value="">Select SubCategory</option>
                  {subcategories.map((sub) => (
                    <option key={sub.categoryID} value={sub.categoryID}>
                      {sub.categoryName}
                    </option>
                  ))}
                </select>
                <span className="error">
                  {isFormSubmitted ? errors.categoryID : ""}
                </span>
              </div>
            </div>

            <div className="Custom-form-row">
              <div className="Custom-form-group">
                <label>Color *</label>
                <div className="Custom-color-input-group">
                  <input
                    type="color"
                    name="productColorHex"
                    value={colorHex}
                    onChange={(e) => {
                      const selectedHex = e.target.value;
                      setColorHex(selectedHex);
                      setHasPickedColor(true);
                      setForm((prev) => ({ ...prev, colorID: "" }));
                      setErrors((prev) => ({ ...prev, color: "" }));
                    }}
                    disabled={isLoading || isSaving}
                  />
                  <select
                    onChange={(e) => {
                      const selectedID = e.target.value;
                      const match = colors.find(
                        (color) => color.colorID === selectedID,
                      );
                      setForm((prev) => ({ ...prev, colorID: selectedID }));
                      if (match?.colorHexCode) {
                        setColorHex(toColorInputValue(match.colorHexCode));
                        setHasPickedColor(true);
                      }
                      setErrors((prev) => ({ ...prev, color: "" }));
                    }}
                    value={form.colorID}
                    name="productColorID"
                    disabled={isLoading || isSaving}
                  >
                    <option value="">Select Product Color</option>
                    {colors.map((color) => (
                      <option key={color.colorID} value={color.colorID}>
                        {color.colorName ?? color.colorHexCode}
                      </option>
                    ))}
                  </select>
                </div>
                <span className="error">
                  {isFormSubmitted ? errors.color : ""}
                </span>
              </div>
              <div className="Custom-form-group">
                <label>Size *</label>
                <select
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, sizeID: e.target.value }));
                    setErrors((prev) => ({ ...prev, sizeID: "" }));
                  }}
                  value={form.sizeID}
                  name="ProductSizeID"
                  disabled={isLoading || isSaving}
                >
                  <option value="">Select Product Size</option>
                  {sizes.map((size) => (
                    <option key={size.sizeID} value={size.sizeID}>
                      {size.sizeName}
                    </option>
                  ))}
                </select>
                <span className="error">
                  {isFormSubmitted ? errors.sizeID : ""}
                </span>
              </div>
            </div>

            <div className="Custom-form-row">
              <div className="Custom-form-group">
                <label>Price ($) *</label>
                <input
                  value={form.price}
                  type="number"
                  name="productPrice"
                  placeholder="99.00"
                  step="0.01"
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, price: e.target.value }));
                    setErrors((prev) => ({ ...prev, price: "" }));
                  }}
                  disabled={isLoading || isSaving}
                />
                <span className="error">
                  {isFormSubmitted ? errors.price : ""}
                </span>
              </div>
              <div className="Custom-form-group">
                <label>Sale Price ($) *</label>
                <input
                  value={form.salePrice}
                  type="number"
                  name="SalePrice"
                  placeholder="120.00"
                  step="0.01"
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, salePrice: e.target.value }));
                    setErrors((prev) => ({ ...prev, salePrice: "" }));
                  }}
                  disabled={isLoading || isSaving}
                />
                <span className="error">
                  {isFormSubmitted ? errors.salePrice : ""}
                </span>
              </div>
              <div className="Custom-form-group">
                <label>Stock Quantity *</label>
                <input
                  value={form.stock}
                  type="number"
                  name="Stock"
                  placeholder="100"
                  onChange={(e) => {
                    setForm((prev) => ({ ...prev, stock: e.target.value }));
                    setErrors((prev) => ({ ...prev, stock: "" }));
                  }}
                  disabled={isLoading || isSaving}
                />
                <span className="error">
                  {isFormSubmitted ? errors.stock : ""}
                </span>
              </div>
            </div>
            <div className="Custom-form-row">
              <div className="Custom-form-group">
                <label>Product Image {ProductProps ? "" : "*"}</label>
                <input
                  type="file"
                  name="productImage"
                  onChange={() =>
                    setErrors((prev) => ({ ...prev, productImage: "" }))
                  }
                  disabled={isLoading || isSaving}
                />
                <span className="error">
                  {isFormSubmitted ? errors.productImage : ""}
                </span>
              </div>
            </div>

            <div className="Custom-form-group">
              <label>
                <input
                  type="checkbox"
                  name="productActive"
                  checked={form.active}
                  onChange={(e) => {
                    setForm((prev) => ({
                      ...prev,
                      active: e.target.checked,
                    }));
                  }}
                  disabled={isLoading || isSaving}
                />
                Active (visible on store)
              </label>
            </div>
          </div>

          <div className="Custom-form-actions" style={{ padding: "0 24px 24px" }}>
            <button
              type="button"
              className="btn-secondary"
              id="cancelProductBtn"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn-primary"
              disabled={isLoading || isSaving}
            >
              {isSaving ? "Saving…" : "Save Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
