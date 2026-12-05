import React, { useEffect, useState } from "react";
import "../../Shared/css/Model.css";
import {
  CategoryResponse,
  FileParameter,
  InternoMicroserviceClient,
  SubCategoryResponse,
} from "../../../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config } from "../../../../../Core/Shared/API-URL";
import {
  getApiErrorMessage,
  showApiErrorAlert,
} from "../../../../../Core/Shared/getApiErrorMessage";
import ActionBusyOverlay from "../../Shared/ActionBusyOverlay";
import { startLenis, stopLenis } from "../../../../../hooks/useLenis";

type props = {
  onClose: () => void;
  categoires: SubCategoryResponse[];
  categoryProps?: string;
  onAddnewCategory: () => void;
};

export default function AddCategoryModel({
  categoires,
  onClose,
  onAddnewCategory,
  categoryProps,
}: props) {
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const [category, setCategory] = useState<CategoryResponse | undefined>(
    undefined,
  );
  const [isLoading, setIsLoading] = useState(!!categoryProps);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    stopLenis();
    return () => startLenis();
  }, []);

  const loadCategory = async () => {
    setIsLoading(true);
    try {
      const response = await Client.categoryDetails(categoryProps!);
      if (response.isSuccess) {
        setCategory(response.data);
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (categoryProps) {
      loadCategory();
    } else {
      setCategory(
        new CategoryResponse({
          categoryID: "",
          categoryImageUrl: "",
          categoryName: "",
          parentCategoryID: "",
        }),
      );
      setIsLoading(false);
    }
  }, [categoryProps]);

  function SetParentCat(e: React.ChangeEvent<HTMLSelectElement>) {
    const value = e.currentTarget.value;

    setCategory(
      (prev) =>
        new CategoryResponse({
          ...prev,
          parentCategoryID: value,
        }),
    );
  }

  function OnSubmitCat(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isLoading || isSaving) return;

    const form = new FormData(e.currentTarget);

    const imageFile = form.get("categoryImage") as File;
    const categoryImage: FileParameter | undefined =
      imageFile && imageFile.size > 0
        ? { data: imageFile, fileName: imageFile.name }
        : undefined;
    const categoryName = form.get("categoryName") as string;
    const parentCategoryID =
      form.get("ParentID") !== "" ? (form.get("ParentID") as string) : undefined;

    const saveCategory = async () => {
      setIsSaving(true);
      try {
        const response =
          category?.categoryID !== ""
            ? await Client.updateCategory(
                category?.categoryID,
                categoryName,
                parentCategoryID,
                categoryImage,
              )
            : await Client.createNewCategory(
                categoryName,
                parentCategoryID,
                categoryImage,
              );
        console.log(response);
        onAddnewCategory();
      } catch (err) {
        showApiErrorAlert(err);
      } finally {
        setIsSaving(false);
      }
    };
    saveCategory();
  }

  return (
    <>
      <div className="Custom-modal" data-lenis-prevent>
        <div className="Custom-modal-content">
          <ActionBusyOverlay
            show={isLoading || isSaving}
            label={isSaving ? "Saving category…" : "Loading category…"}
          />
          <div className="Custom-modal-header">
            <h3>{categoryProps ? "Edit Category" : "Add Category"}</h3>
            <button className="close-btn" onClick={onClose}>
              &times;
            </button>
          </div>
          <form onSubmit={OnSubmitCat}>
            <div className="Custom-form-group">
              <label>Category Name *</label>
              <input
                key={category?.categoryID ?? "new"}
                defaultValue={category?.categoryName ?? ""}
                type="text"
                name="categoryName"
                required
                placeholder="e.g., Women, Men, Kids"
                disabled={isLoading || isSaving}
              />
            </div>
            <div className="Custom-form-group">
              <label>Parent Category</label>
              <select
                name="ParentID"
                onChange={SetParentCat}
                value={category?.parentCategoryID ?? ""}
                disabled={isLoading || isSaving}
              >
                <option value="">None (Main Category)</option>
                {categoires.map((cat) => (
                  <option key={cat.categoryID} value={cat.categoryID}>
                    {cat.categoryName}
                  </option>
                ))}
              </select>
            </div>
            <div className="Custom-form-group">
              <label>Category Image *</label>
              <input
                type="file"
                name="categoryImage"
                placeholder="e.g., Women, Men, Kids"
                disabled={isLoading || isSaving}
              />
            </div>
            <div className="Custom-form-actions">
              <button
                type="button"
                className="btn-secondary"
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
                {isSaving ? "Saving…" : "Save Category"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
