using System.Text.RegularExpressions;

namespace E_Commerce_Inerno.Core.Validation
{
    /// <summary>
    /// Egyptian mobile numbers in canonical form: +201[0125]########
    /// Accepts common inputs: 01xxxxxxxxx, 201xxxxxxxxx, 00201xxxxxxxxx, +201xxxxxxxxx
    /// </summary>
    public static class EgyptianPhone
    {
        public const string CanonicalPattern = @"^\+201[0125]\d{8}$";
        public const string ErrorMessage =
            "Use a valid Egyptian mobile number (e.g. 01012345678 or +201012345678)";

        private static readonly Regex CanonicalRegex =
            new(CanonicalPattern, RegexOptions.Compiled | RegexOptions.CultureInvariant);

        public static string Normalize(string? raw)
        {
            if (string.IsNullOrWhiteSpace(raw))
                return string.Empty;

            var value = Regex.Replace(raw.Trim(), @"[\s\-()]", "");

            if (value.StartsWith("0020", StringComparison.Ordinal))
                value = "+" + value[2..];
            else if (value.StartsWith("20", StringComparison.Ordinal) && value.Length == 12)
                value = "+" + value;
            else if (Regex.IsMatch(value, @"^01[0125]\d{8}$"))
                value = "+2" + value;

            return value;
        }

        public static bool IsValid(string? raw)
            => CanonicalRegex.IsMatch(Normalize(raw));

        public static bool LooksLikePhone(string? raw)
        {
            if (string.IsNullOrWhiteSpace(raw)) return false;
            var value = raw.Trim();
            if (value.Contains('@')) return false;
            return Regex.IsMatch(value.Replace(" ", ""), @"^(\+?20|0020|0)?1[0125]");
        }
    }
}
