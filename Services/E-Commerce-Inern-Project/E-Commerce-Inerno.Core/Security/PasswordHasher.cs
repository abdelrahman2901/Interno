using System.Security.Cryptography;
using System.Text;

namespace E_Commerce_Inerno.Core.Security
{
    // Passwords are one-way hashed (SHA-256 + per-password salt), never stored reversibly.
    public static class PasswordHasher
    {
        private const string FormatPrefix = "v1";
        private const int SaltSize = 16;

        public static string Hash(string password)
        {
            byte[] salt = RandomNumberGenerator.GetBytes(SaltSize);
            byte[] hash = ComputeHash(password, salt);
            return $"{FormatPrefix}:{Convert.ToBase64String(salt)}:{Convert.ToBase64String(hash)}";
        }

        public static bool Verify(string password, string? storedPassword)
        {
            if (string.IsNullOrEmpty(password) || string.IsNullOrEmpty(storedPassword))
            {
                return false;
            }

            string[] parts = storedPassword.Split(':');
            if (parts.Length != 3 || parts[0] != FormatPrefix)
            {
                // Legacy rows were stored as plaintext, compare them as-is once so old users can still sign in.
                return FixedTimeEquals(storedPassword, password);
            }

            try
            {
                byte[] salt = Convert.FromBase64String(parts[1]);
                byte[] expected = Convert.FromBase64String(parts[2]);
                byte[] actual = ComputeHash(password, salt);
                return CryptographicOperations.FixedTimeEquals(expected, actual);
            }
            catch (FormatException)
            {
                return false;
            }
        }

        public static bool IsHashed(string? storedPassword)
        {
            if (string.IsNullOrEmpty(storedPassword))
            {
                return false;
            }

            string[] parts = storedPassword.Split(':');
            return parts.Length == 3 && parts[0] == FormatPrefix;
        }

        private static byte[] ComputeHash(string password, byte[] salt)
        {
            byte[] passwordBytes = Encoding.UTF8.GetBytes(password);
            byte[] salted = new byte[salt.Length + passwordBytes.Length];
            salt.CopyTo(salted, 0);
            passwordBytes.CopyTo(salted, salt.Length);
            return SHA256.HashData(salted);
        }

        private static bool FixedTimeEquals(string left, string right)
            => CryptographicOperations.FixedTimeEquals(Encoding.UTF8.GetBytes(left), Encoding.UTF8.GetBytes(right));
    }
}
