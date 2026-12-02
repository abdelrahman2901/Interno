import { useEffect, useState } from "react";
import { AreaResponse, CityResponse, InternoMicroserviceClient } from "../../../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config } from "../../../../../Core/Shared/API-URL";
import DeleteCityModel from "./Models/DeleteCityMode";
import Add_UpdateCityModel from "./Models/Add_UpdateCityModel";
import { getApiErrorMessage } from "../../../../../Core/Shared/getApiErrorMessage";
import ActionBusyOverlay from "../../Shared/ActionBusyOverlay";
type props = {
  citiesProps: CityResponse[];
  areaProps: AreaResponse[];
};

export default function CityComponent({ citiesProps, areaProps }: props) {
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const [cities, setCities] = useState<CityResponse[]>([]);
  const [areas, setAreas] = useState<AreaResponse[]>([]);
  const [isOpenModel, setIsOpenModel] = useState<boolean>(false);
  const [isDeletingCity, setIsDeletingCity] = useState<boolean>(false);
  const [selectedCityID, setSelectedCityID] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  useEffect(() => {
    if (cities.length === 0) {
      setCities(citiesProps);
    }
    if (areas.length === 0) {
      setAreas(areaProps);
    }
  }, [areaProps, citiesProps]);

  const loadCities = async () => {
    setIsBusy(true);
    try {
      const response = await Client.getAllCities();
      if (response.isSuccess) {
        setCities(response.data!);
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  };
  function extractCityID(CityID: string) {
    return `City-${CityID.slice(0, 3)}`;
  }
  function extractCityAreasCount(CityID: string) {
    return areas.slice().filter((r) => r.cityID === CityID).length;
  }
  function EditCity(cityID: string) {
    setSelectedCityID(cityID);
    setIsOpenModel(true);
  }
  async function DeleteCity() {
    setIsBusy(true);
    try {
      const response = await Client.deleteCity(selectedCityID!);
      if (response.isSuccess) {
        setIsDeletingCity(false);
        await loadCities();
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsBusy(false);
    }
  }

  function onDeleteActionResultEvent(result: boolean) {
    if (result) {
      console.log(selectedCityID);

      DeleteCity();
    }
    setIsDeletingCity(false);
  }
  function toggleDeleteModel() {
    setIsDeletingCity(!isDeletingCity);
  }
  function toggleAdd_UpdateModel() {
    setIsOpenModel(!isOpenModel);
    if (isOpenModel === false) {
      setSelectedCityID(null);
    }
  }
  function reLoadCitiesEvent() {
    toggleAdd_UpdateModel();
    loadCities();
  }

  return (
    <>
      <main className="main-content dashboard-busy-host">
        <ActionBusyOverlay show={isBusy} label="Processing…" />
        <header className="top-header">
          <h2>Cities Management</h2>
          <button
            className="btn-primary"
            onClick={toggleAdd_UpdateModel}
            disabled={isBusy}
          >
            + Add New City
          </button>
        </header>

        <div className="content-section">
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>City ID</th>
                  <th>City Name</th>
                  <th>Number of Areas</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {cities.map((city) => (
                  <tr key={city.cityID}>
                    <td>
                      <span className="id-badge">
                        {extractCityID(city.cityID ?? "")}
                      </span>
                    </td>
                    <td>
                      <strong>{city.cityName}</strong>
                    </td>
                    <td>
                      <span className="count-badge">
                        {extractCityAreasCount(city.cityID ?? "")} areas
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn-icon btn-edit"
                        onClick={() => {
                          EditCity(city.cityID!);
                        }}
                        title="Edit"
                        type="button"
                      >
                        ✏️
                      </button>
                      <button
                        type="button"
                        className="btn-icon btn-delete"
                        onClick={() => {
                          setSelectedCityID(city.cityID!);
                          toggleDeleteModel();
                        }}
                        title="Delete"
                      >
                        🗑️
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {cities.length === 0 && (
              <div className="empty-state" id="emptyState">
                <div className="empty-icon">🏙️</div>
                <h3>No Cities Found</h3>
                <p>Add your first city to get started</p>
                <button className="btn-primary" onClick={toggleAdd_UpdateModel}>
                  Add City
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
      {isOpenModel && (
        <Add_UpdateCityModel
          onCloseModel={toggleAdd_UpdateModel}
          onReloadCities={reLoadCitiesEvent}
          cityIDProps={selectedCityID}
        />
      )}
      {isDeletingCity && (
        <DeleteCityModel onActionResult={onDeleteActionResultEvent} />
      )}
    </>
  );
}
