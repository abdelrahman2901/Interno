import { useEffect, useState } from "react";
import {
  BannerSlideResponse,
  ColorResponse,
  FileParameter,
  InternoMicroserviceClient,
} from "../../../../../Core/API/Interno-Microservice-Client/Interno-Microservice-Client";
import { API, config, getBannerImageUrl } from "../../../../../Core/Shared/API-URL";
import { getApiErrorMessage } from "../../../../../Core/Shared/getApiErrorMessage";
import ActionBusyOverlay from "../../Shared/ActionBusyOverlay";
import "../../Shared/css/Model.css";
import { startLenis, stopLenis } from "../../../../../hooks/useLenis";

type props = {
  onClose: () => void;
  bannerIDProps: string | null;
  onActionResult: () => void;
};

/** `<input type="color">` requires #rrggbb */
function toColorInputValue(hex?: string | null) {
  if (!hex) return "#000000";
  let value = hex.trim();
  if (!value.startsWith("#")) value = `#${value}`;
  if (value.length === 4) {
    value = `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }
  return /^#[0-9a-fA-F]{6}$/i.test(value) ? value.toLowerCase() : "#000000";
}

function colorFromHex(hex: string, colors: ColorResponse[]) {
  const normalized = toColorInputValue(hex);
  const match = colors.find(
    (c) => toColorInputValue(c.colorHexCode) === normalized,
  );
  return new ColorResponse({
    colorID: match?.colorID,
    colorName: match?.colorName,
    colorHexCode: normalized,
  });
}

function colorFromId(colorID: string, colors: ColorResponse[]) {
  const match = colors.find((c) => c.colorID === colorID);
  return new ColorResponse({
    colorID: match?.colorID ?? colorID,
    colorName: match?.colorName,
    colorHexCode: toColorInputValue(match?.colorHexCode),
  });
}

export default function BannerAdd_UpdateModel({
  bannerIDProps,
  onClose,
  onActionResult,
}: props) {
  const Client = new InternoMicroserviceClient(config.gatewayUrl, API);
  const [banner, setBanner] = useState<BannerSlideResponse>(
    new BannerSlideResponse(),
  );
  const [colors, setColors] = useState<ColorResponse[]>([]);
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(!!bannerIDProps);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    stopLenis();
    return () => startLenis();
  }, []);

  const loadBanner = async () => {
    setIsLoading(true);
    try {
      const response = await Client.getBannnerByID(bannerIDProps!);
      if (response.data && response.isSuccess) {
        const data = response.data;
        setBanner(
          new BannerSlideResponse({
            ...data,
            backgroundColor: data.backgroundColor
              ? new ColorResponse({
                  ...data.backgroundColor,
                  colorHexCode: toColorInputValue(
                    data.backgroundColor.colorHexCode,
                  ),
                })
              : undefined,
            accentColor: data.accentColor
              ? new ColorResponse({
                  ...data.accentColor,
                  colorHexCode: toColorInputValue(
                    data.accentColor.colorHexCode,
                  ),
                })
              : undefined,
          }),
        );
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    } finally {
      setIsLoading(false);
    }
  };

  const loadColors = async () => {
    try {
      const response = await Client.getAllColors();
      if (response.data && response.isSuccess) {
        setColors(response.data);
      }
    } catch (err) {
      console.error(getApiErrorMessage(err));
    }
  };

  useEffect(() => {
    loadColors();
  }, []);

  useEffect(() => {
    if (bannerIDProps) {
      loadBanner();
    } else {
      setIsLoading(false);
    }
  }, [bannerIDProps]);

  const toFileParameter = (file: File): FileParameter => ({
    data: file,
    fileName: file.name,
  });

  function setBackgroundColor(next: ColorResponse) {
    setBanner(
      (prev) =>
        new BannerSlideResponse({
          ...prev,
          backgroundColor: next,
        }),
    );
  }

  function setAccentColor(next: ColorResponse) {
    setBanner(
      (prev) =>
        new BannerSlideResponse({
          ...prev,
          accentColor: next,
        }),
    );
  }

  function SaveChanges() {
    const bannerImage = selectedImage
      ? toFileParameter(selectedImage)
      : null;
    const save = async () => {
      setIsSaving(true);
      try {
        const response = banner.bannerSlideID
          ? await Client.updateBanner(
              banner.bannerSlideID,
              banner.title,
              banner.subtitle,
              banner.cta,
              banner.backgroundColor?.colorID ?? null,
              banner.backgroundColor?.colorHexCode ?? null,
              banner.accentColor?.colorID ?? null,
              banner.accentColor?.colorHexCode ?? null,
              banner.label,
              banner.bannerLink ?? null,
              bannerImage,
            )
          : await Client.createBanner(
              banner.title,
              banner.subtitle,
              banner.cta,
              banner.backgroundColor?.colorID ?? null,
              banner.backgroundColor?.colorHexCode ?? null,
              banner.accentColor?.colorID ?? null,
              banner.accentColor?.colorHexCode ?? null,
              banner.label,
              banner.bannerLink ?? null,
              bannerImage,
            );
        if (response.isSuccess) {
          onActionResult();
        }
      } catch (err) {
        console.error(getApiErrorMessage(err));
      } finally {
        setIsSaving(false);
      }
    };
    save();
  }

  const bgHex = toColorInputValue(banner.backgroundColor?.colorHexCode);
  const accentHex = toColorInputValue(banner.accentColor?.colorHexCode);

  return (
    <>
      <div className="Custom-modal" data-lenis-prevent>
        <div className="Custom-modal-content Custom-modal-large">
          <ActionBusyOverlay
            show={isLoading || isSaving}
            label={isSaving ? "Saving banner…" : "Loading banner…"}
          />
          <div className="Custom-modal-header">
            <h3>{bannerIDProps ? "Edit Banner" : "Add New Banner"}</h3>
            <button className="modal-close" onClick={onClose}>
              &times;
            </button>
          </div>
          <form>
            <div className="Custom-modal-body">
              <div className="Custom-form-section">
                <h4 className="Custom-section-title">Banner Content</h4>

                <div className="Custom-form-group">
                  <label>Title *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Summer Collection 2026"
                    onChange={(e) => {
                      const title = e.currentTarget.value;
                      setBanner(
                        (prev) =>
                          new BannerSlideResponse({ ...prev, title: title }),
                      );
                    }}
                    value={banner.title ?? ""}
                  />
                  <small className="Custom-form-hint">
                    Use &lt;br&gt; for line breaks
                  </small>
                </div>

                <div className="Custom-form-group">
                  <label>Subtitle *</label>
                  <input
                    type="text"
                    onChange={(e) => {
                      const subtitle = e.currentTarget.value;
                      setBanner(
                        (prev) =>
                          new BannerSlideResponse({
                            ...prev,
                            subtitle: subtitle,
                          }),
                      );
                    }}
                    value={banner.subtitle ?? ""}
                    placeholder="e.g., Light fabrics, timeless style"
                  />
                </div>

                <div className="Custom-form-row">
                  <div className="Custom-form-group">
                    <label>Label</label>
                    <input
                      type="text"
                      placeholder="e.g., SEASON 2026"
                      onChange={(e) => {
                        const label = e.currentTarget.value;
                        setBanner(
                          (prev) =>
                            new BannerSlideResponse({ ...prev, label: label }),
                        );
                      }}
                      value={banner.label ?? ""}
                    />
                  </div>
                  <div className="Custom-form-group">
                    <label>Button Text *</label>
                    <input
                      type="text"
                      placeholder="e.g., Shop Women"
                      onChange={(e) => {
                        const cta = e.currentTarget.value;
                        setBanner(
                          (prev) =>
                            new BannerSlideResponse({ ...prev, cta: cta }),
                        );
                      }}
                      value={banner.cta ?? ""}
                    />
                  </div>
                </div>

                <div className="Custom-form-group">
                  <label>Button Link *</label>
                  <input
                    type="text"
                    placeholder="e.g., /Home/Products or https://example.com"
                    onChange={(e) => {
                      const bannerLink = e.currentTarget.value;
                      setBanner(
                        (prev) =>
                          new BannerSlideResponse({
                            ...prev,
                            bannerLink,
                          }),
                      );
                    }}
                    value={banner.bannerLink ?? ""}
                    required
                  />
                  <small className="Custom-form-hint">
                    Internal path (e.g. /Home/Products) or full URL
                  </small>
                </div>
              </div>

              <div className="Custom-form-section">
                <h4 className="Custom-section-title">Visual Design</h4>
                <div className="Custom-form-row">
                  <div className="Custom-form-group">
                    <label>Background Color *</label>
                    <div className="Custom-color-input-group">
                      <input
                        type="color"
                        value={bgHex}
                        onChange={(e) => {
                          setBackgroundColor(
                            colorFromHex(e.currentTarget.value, colors),
                          );
                        }}
                      />
                      <select
                        onChange={(e) => {
                          setBackgroundColor(
                            colorFromId(e.currentTarget.value, colors),
                          );
                        }}
                        value={banner.backgroundColor?.colorID ?? ""}
                      >
                        <option value="">Custom / pick</option>
                        {colors.map((color) => (
                          <option key={color.colorID} value={color.colorID}>
                            {color.colorName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="Custom-form-group">
                    <label>Accent Color *</label>
                    <div className="Custom-color-input-group">
                      <input
                        type="color"
                        value={accentHex}
                        onChange={(e) => {
                          setAccentColor(
                            colorFromHex(e.currentTarget.value, colors),
                          );
                        }}
                      />
                      <select
                        onChange={(e) => {
                          setAccentColor(
                            colorFromId(e.currentTarget.value, colors),
                          );
                        }}
                        value={banner.accentColor?.colorID ?? ""}
                      >
                        <option value="">Custom / pick</option>
                        {colors.map((color) => (
                          <option key={color.colorID} value={color.colorID}>
                            {color.colorName}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                <div className="Custom-form-group">
                  <label>Image</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      const image = e.currentTarget.files?.[0] ?? null;
                      setSelectedImage(image);
                    }}
                  />
                  <small className="Custom-form-hint">
                    Optional — leave empty to keep the current image on update
                  </small>
                </div>
              </div>
              {!banner.bannerSlideID && (
                <div className="Custom-form-section">
                  <div className="Custom-form-row">
                    <div className="Custom-form-group">
                      <label className="Custom-checkbox-label">
                        <input type="checkbox" />
                        <span>Active (Visible to customers)</span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              <div className="form-section">
                <h4 className="section-title">Live Preview</h4>
                <div
                  className="banner-preview-container"
                  style={{ backgroundColor: bgHex }}
                >
                  <div className="banner-content">
                    {banner.label && (
                      <span
                        className="banner-label"
                        style={{ color: accentHex }}
                      >
                        {banner.label}
                      </span>
                    )}
                    <h3
                      className="banner-title"
                      style={{ color: accentHex }}
                      dangerouslySetInnerHTML={{ __html: banner.title ?? "" }}
                    />
                    <p className="banner-subtitle">{banner.subtitle}</p>
                    {banner.cta && (
                      <button
                        type="button"
                        className="banner-cta"
                        style={{
                          backgroundColor: accentHex,
                          borderColor: accentHex,
                        }}
                      >
                        {banner.cta}
                      </button>
                    )}
                  </div>
                  <div className="banner-image">
                    <img
                      src={
                        selectedImage
                          ? URL.createObjectURL(selectedImage)
                          : getBannerImageUrl(
                              banner.bannerSlideID ?? banner.imageUrl,
                            )
                      }
                      alt=""
                    />
                  </div>
                </div>
              </div>
            </div>
            <div className="Custom-modal-footer">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Cancel
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={SaveChanges}
                disabled={isSaving}
              >
                {isSaving ? "Saving…" : "Save Banner"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
