import { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { InternoMicroserviceClient } from "../../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config } from "../../../../Core/Shared/API-URL";
import { getApiErrorMessage } from "../../../../Core/Shared/getApiErrorMessage";
import { formatCompactNumber } from "../../../../Core/Shared/formatCompactNumber";
import ActionBusyOverlay from "../Shared/ActionBusyOverlay";
import "./OverViewCharts.css";

function useCountUp(value: number, enabled: boolean) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    if (!enabled) {
      setDisplay(0);
      return;
    }
    const counter = { n: 0 };
    const tween = gsap.to(counter, {
      n: value,
      duration: 0.7,
      ease: "power2.out",
      onUpdate: () => setDisplay(Math.round(counter.n)),
    });
    return () => {
      tween.kill();
    };
  }, [value, enabled]);
  return display;
}

type ChartBar = {
  key: string;
  label: string;
  value: number;
  color: string;
};

export default function OverViewSection() {
  const [totalProducts, setTotalProducts] = useState(0);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalUsers, setTotalUsers] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const statsRef = useRef<HTMLDivElement | null>(null);
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const shownRevenue = useCountUp(totalRevenue, !isLoading);
  const shownOrders = useCountUp(totalOrders, !isLoading);
  const shownProducts = useCountUp(totalProducts, !isLoading);
  const shownUsers = useCountUp(totalUsers, !isLoading);

  const loadOverView = async () => {
    setIsLoading(true);
    try {
      const response = await Client.getOverView();
      if (response.data && response.isSuccess) {
        setTotalProducts(response.data.totalProducts ?? 0);
        setTotalOrders(response.data.totalOrders ?? 0);
        setTotalRevenue(response.data.totalRevenue ?? 0);
        setTotalUsers(response.data.totalUsers ?? 0);
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadOverView();
  }, []);

  useEffect(() => {
    if (isLoading || !statsRef.current) return;
    const cards = statsRef.current.querySelectorAll(".stat-card");
    gsap.fromTo(
      cards,
      { opacity: 0, y: 18 },
      { opacity: 1, y: 0, duration: 0.45, stagger: 0.08, ease: "power2.out" },
    );
  }, [isLoading]);

  const bars: ChartBar[] = useMemo(
    () => [
      { key: "users", label: "Users", value: totalUsers, color: "#8b6f5e" },
      { key: "orders", label: "Orders", value: totalOrders, color: "#2c2c2c" },
      {
        key: "products",
        label: "Products",
        value: totalProducts,
        color: "#c4a484",
      },
    ],
    [totalUsers, totalOrders, totalProducts],
  );

  const maxBar = Math.max(1, ...bars.map((b) => b.value));
  const revenueShare = Math.min(
    100,
    Math.round((totalRevenue / Math.max(totalRevenue, 1)) * 100),
  );
  const avgOrderValue =
    totalOrders > 0 ? totalRevenue / totalOrders : 0;

  return (
    <div className="dashboard-busy-host">
      <ActionBusyOverlay show={isLoading} label="Loading overview…" />
      <div className="stats-grid" ref={statsRef}>
        <div className="stat-card">
          <div className="stat-icon">💰</div>
          <div className="stat-info">
            <h3>Total Revenue</h3>
            <p className="stat-value">${formatCompactNumber(shownRevenue)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👤</div>
          <div className="stat-info">
            <h3>Total Users</h3>
            <p className="stat-value">{formatCompactNumber(shownUsers)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">📦</div>
          <div className="stat-info">
            <h3>Total Orders</h3>
            <p className="stat-value">{formatCompactNumber(shownOrders)}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🏷️</div>
          <div className="stat-info">
            <h3>Total Products</h3>
            <p className="stat-value">{formatCompactNumber(shownProducts)}</p>
          </div>
        </div>
      </div>

      <div className="overview-charts">
        <section className="overview-chart-card">
          <header className="overview-chart-header">
            <h3>Catalog vs demand</h3>
            <p>Relative scale of users, orders, and products</p>
          </header>
          <div className="overview-bar-chart" role="img" aria-label="Overview bar chart">
            {bars.map((bar) => {
              const height = Math.max(8, Math.round((bar.value / maxBar) * 160));
              return (
                <div className="overview-bar-col" key={bar.key}>
                  <div className="overview-bar-value">
                    {formatCompactNumber(bar.value)}
                  </div>
                  <div
                    className="overview-bar"
                    style={{ height, background: bar.color }}
                    title={`${bar.label}: ${bar.value}`}
                  />
                  <div className="overview-bar-label">{bar.label}</div>
                </div>
              );
            })}
          </div>
        </section>

        <section className="overview-chart-card">
          <header className="overview-chart-header">
            <h3>Revenue snapshot</h3>
            <p>Average order value from current totals</p>
          </header>
          <div className="overview-donut-wrap">
            <div
              className="overview-donut"
              style={{
                background: `conic-gradient(#8b6f5e 0 ${Math.max(8, revenueShare)}%, #e8ddd4 0)`,
              }}
              aria-hidden="true"
            >
              <div className="overview-donut-hole">
                <strong>${formatCompactNumber(avgOrderValue)}</strong>
                <span>AOV</span>
              </div>
            </div>
            <ul className="overview-legend">
              <li>
                <span className="swatch swatch-accent" />
                Revenue ${formatCompactNumber(totalRevenue)}
              </li>
              <li>
                <span className="swatch swatch-ink" />
                Orders {formatCompactNumber(totalOrders)}
              </li>
              <li>
                <span className="swatch swatch-sand" />
                Users {formatCompactNumber(totalUsers)}
              </li>
            </ul>
          </div>
        </section>
      </div>
    </div>
  );
}
