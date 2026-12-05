using E_Commerce_Interno.Domain.DTO.OrderDTO;
using E_Commerce_Interno.Domain.DTO.OrderItemsDTO;
using System.Globalization;
using System.Text;

namespace E_Commerce_Inerno.Core.Features.Orders.Query.GetOrderInvoiceQ
{
    /// <summary>
    /// Writes the invoice PDF without any external dependency: core PDF fonts (Helvetica/Courier),
    /// A4 pages and a simple line based layout.
    /// </summary>
    public static class InvoicePdfBuilder
    {
        private const int PageWidth = 595;
        private const int PageHeight = 842;
        private const int MarginX = 40;
        private const int FirstLineY = 800;
        private const int LineHeight = 15;
        private const int MaxLinesPerPage = 50;
        private const int ItemNameWidth = 40;
        private const int ItemQtyWidth = 6;
        private const int ItemUnitWidth = 14;
        private const int ItemTotalWidth = 14;
        private const int TotalLineWidth = ItemNameWidth + ItemQtyWidth + ItemUnitWidth + ItemTotalWidth;

        private readonly record struct Line(string Text, float Size, bool Bold = false, bool Mono = false);

        public static byte[] Build(OrderDetailsResponse order)
        {
            List<Line> lines = BuildLines(order);
            int pageCount = Math.Max(1, (lines.Count + MaxLinesPerPage - 1) / MaxLinesPerPage);

            var document = new StringBuilder();
            document.Append("%PDF-1.4\n");

            var offsets = new List<int> { 0 };
            void StartObject(int number)
            {
                offsets.Add(document.Length);
                document.Append(number).Append(" 0 obj\n");
            }

            int firstPageObject = 3;
            int firstFontObject = firstPageObject + pageCount;
            int firstContentObject = firstFontObject + 3;
            int lastObject = firstContentObject + pageCount - 1;

            StartObject(1);
            document.Append("<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

            StartObject(2);
            document.Append("<< /Type /Pages /Kids [");
            for (int page = 0; page < pageCount; page++)
            {
                document.Append(firstPageObject + page).Append(" 0 R ");
            }
            document.Append("] /Count ").Append(pageCount).Append(" >>\nendobj\n");

            for (int page = 0; page < pageCount; page++)
            {
                StartObject(firstPageObject + page);
                document.Append("<< /Type /Page /Parent 2 0 R ")
                    .Append($"/MediaBox [0 0 {PageWidth} {PageHeight}] ")
                    .Append("/Resources << /Font << ")
                    .Append($"/F1 {firstFontObject} 0 R /F2 {firstFontObject + 1} 0 R /F3 {firstFontObject + 2} 0 R ")
                    .Append(">> >> ")
                    .Append($"/Contents {firstContentObject + page} 0 R >>\nendobj\n");
            }

            StartObject(firstFontObject);
            document.Append("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");
            StartObject(firstFontObject + 1);
            document.Append("<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n");
            StartObject(firstFontObject + 2);
            document.Append("<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>\nendobj\n");

            for (int page = 0; page < pageCount; page++)
            {
                string content = BuildContent(lines.Skip(page * MaxLinesPerPage).Take(MaxLinesPerPage));
                StartObject(firstContentObject + page);
                document.Append("<< /Length ").Append(content.Length).Append(" >>\nstream\n")
                    .Append(content).Append("\nendstream\nendobj\n");
            }

            int xrefOffset = document.Length;
            document.Append("xref\n0 ").Append(lastObject + 1).Append('\n');
            document.Append("0000000000 65535 f \n");
            for (int number = 1; number <= lastObject; number++)
            {
                document.Append(offsets[number].ToString("D10", CultureInfo.InvariantCulture)).Append(" 00000 n \n");
            }
            document.Append("trailer\n<< /Size ").Append(lastObject + 1).Append(" /Root 1 0 R >>\n");
            document.Append("startxref\n").Append(xrefOffset).Append("\n%%EOF\n");

            return Encoding.ASCII.GetBytes(document.ToString());
        }

        private static List<Line> BuildLines(OrderDetailsResponse order)
        {
            var lines = new List<Line>
            {
                new("INTERNO", 20, Bold: true),
                new("Order Invoice", 14, Bold: true),
                new(string.Empty, 10),
                new($"Order Number: {Clean(order.OrderNumber)}", 10),
                new($"Order Date: {order.OrderDate.ToString("yyyy-MM-dd HH:mm", CultureInfo.InvariantCulture)}", 10),
                new($"Order Status: {order.OrderStatus}", 10),
                new($"Payment Method: {Clean(order.PaymentMethod)}", 10),
                new($"Customer: {Clean(order.UserName)} ({Clean(order.UserEmail)})", 10)
            };

            if (order.Address != null)
            {
                string address = string.Join(", ", new[]
                {
                    order.Address.MainAddress,
                    order.Address.AreaName,
                    order.Address.CityName
                }.Where(part => !string.IsNullOrWhiteSpace(part)));

                if (!string.IsNullOrWhiteSpace(address))
                {
                    lines.Add(new Line($"Address: {Clean(address)}", 10));
                }
            }

            lines.Add(new Line(string.Empty, 10));
            lines.Add(new Line(BuildItemRow("Product", "Qty", "Unit", "Total"), 9, Mono: true));
            lines.Add(new Line(new string('-', TotalLineWidth), 9, Mono: true));

            foreach (OrderItemResponse item in order.OrderItems)
            {
                decimal unitPrice = item.Product.SalePrice != null && item.Product.SalePrice != 0
                    ? item.Product.SalePrice.Value
                    : item.Product.Price;

                lines.Add(new Line(BuildItemRow(
                    Clean(item.Product.ProductName),
                    item.Quantity.ToString(CultureInfo.InvariantCulture),
                    Money(unitPrice),
                    Money(unitPrice * item.Quantity)), 9, Mono: true));
            }

            lines.Add(new Line(new string('-', TotalLineWidth), 9, Mono: true));
            lines.Add(new Line(BuildTotalRow("Subtotal:", order.Subtotal), 9, Mono: true));
            if (order.DiscountAmount > 0)
            {
                lines.Add(new Line(BuildTotalRow("Discount:", order.DiscountAmount), 9, Mono: true));
            }
            lines.Add(new Line(BuildTotalRow("Shipping:", order.ShippingCosts?.ShippingCost ?? 0m), 9, Mono: true));
            lines.Add(new Line(BuildTotalRow("TOTAL:", order.TotalAmount), 9, Mono: true));
            lines.Add(new Line(string.Empty, 10));
            lines.Add(new Line("Thank you for shopping with Interno.", 9));

            return lines;
        }

        private static string BuildContent(IEnumerable<Line> pageLines)
        {
            var content = new StringBuilder();
            float y = FirstLineY;

            foreach (Line line in pageLines)
            {
                string font = line.Mono ? "F3" : line.Bold ? "F2" : "F1";
                content.Append("BT\n")
                    .Append('/').Append(font).Append(' ').Append(Format(line.Size)).Append(" Tf\n")
                    .Append("1 0 0 1 ").Append(MarginX).Append(' ').Append(Format(y)).Append(" Tm\n")
                    .Append('(').Append(Escape(line.Text)).Append(") Tj\n")
                    .Append("ET\n");
                y -= LineHeight;
            }

            return content.ToString();
        }

        private static string BuildItemRow(string name, string qty, string unit, string total)
        {
            return Fit(name, ItemNameWidth).PadRight(ItemNameWidth)
                + qty.PadLeft(ItemQtyWidth)
                + unit.PadLeft(ItemUnitWidth)
                + total.PadLeft(ItemTotalWidth);
        }

        private static string BuildTotalRow(string label, decimal amount)
        {
            string value = Money(amount);
            int padding = TotalLineWidth - label.Length - value.Length;
            return label + new string(' ', Math.Max(1, padding)) + value;
        }

        private static string Money(decimal amount) => amount.ToString("N2", CultureInfo.InvariantCulture);

        private static string Fit(string value, int width)
        {
            if (value.Length <= width)
            {
                return value;
            }
            return width <= 3 ? value[..width] : value[..(width - 3)] + "...";
        }

        private static string Clean(string? value)
        {
            if (string.IsNullOrWhiteSpace(value))
            {
                return string.Empty;
            }

            var builder = new StringBuilder(value.Length);
            foreach (char character in value.Trim())
            {
                builder.Append(character is >= ' ' and <= '~' ? character : ' ');
            }
            return builder.ToString();
        }

        private static string Escape(string value)
        {
            return value.Replace("\\", "\\\\").Replace("(", "\\(").Replace(")", "\\)");
        }

        private static string Format(float value) => value.ToString("0.###", CultureInfo.InvariantCulture);
    }
}
