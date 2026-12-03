import { useSearchParams } from "react-router-dom";
import ProductsSideBarFilter from "../../Components/ProductPage-Components/ProductsSideBarFilter/ProductsSideBarFilter";
import ProductsSection from "../../Components/ProductSection/ProductsSection";
import "./Product-Page.css";
import { useEffect } from "react";
import { FilterPageModel } from "../../Components/ProductPage-Components/Model/FilterPageModel";
import { useFilterStore } from "../../../Core/Global-State-Management/Zusstand/FilterStore/FilterStore";

export default function ProductsPage() {
  const [params] = useSearchParams();

  const { filter, setFilter } = useFilterStore();
  useEffect(() => {
    const paramFilter: FilterPageModel = {
      CategoryID: params.get("CategoryID") || undefined,
      SubCategoryID: params.get("SubCategoryID") || undefined,
      SizeID: params.get("SizeID") || undefined,
      ColorID: params.get("ColorID") || undefined,
      Price: Number(params.get("Price")) || 0,
      Sort: "",
      PageSize: 12,
    };
    console.log("paramFilter", paramFilter);
    setFilter(paramFilter);
    console.log("filter", filter);
  }, []);

  return (
    <>
      <div className="products-container">
        <ProductsSideBarFilter />
        <main className="products-main">
          <div className="products-toolbar">
            <div className="toolbar-actions">
              <select
                className="sort-select"
                aria-label="Page size"
                onChange={(e) => {
                  setFilter({ PageSize: Number(e.currentTarget.value) });
                }}
                value={filter.PageSize ?? 12}
              >
                <option value={12}>12 per page</option>
                <option value={24}>24 per page</option>
                <option value={36}>36 per page</option>
                <option value={48}>48 per page</option>
              </select>
              <select
                className="sort-select"
                aria-label="Sort products"
                onChange={(e) => {
                  const sort = e.currentTarget.value;
                  setFilter({ Sort: sort });
                }}
                value={filter.Sort}
              >
                <option value="All">Featured</option>
                <option value="new">Newest</option>
                <option value="priceL">Price: Low to High</option>
                <option value="priceH">Price: High to Low</option>
                <option value="nameA">Name: A-Z</option>
                <option value="nameZ">Name: Z-A</option>
              </select>
            </div>
          </div>
          <ProductsSection />
        </main>
      </div>
    </>
  );
}
