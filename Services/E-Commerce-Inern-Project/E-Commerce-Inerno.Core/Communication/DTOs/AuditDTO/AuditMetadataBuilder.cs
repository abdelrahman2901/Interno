using System.Collections;
using System.Collections.Concurrent;
using System.Reflection;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace E_Commerce_Inerno.Core.Communication.DTOs.AuditDTO
{
    /// <summary>
    /// Builds compact audit payloads from scalar properties only.
    /// Serializing whole EF entities also dragged navigation collections and
    /// secret fields (password, refresh token) into the audit call, which added
    /// latency in production. This builder keeps payloads small and masks secrets.
    /// </summary>
    public static class AuditMetadataBuilder
    {
        private const int MaxStringLength = 512;
        private const string MaskedValue = "***";

        private static readonly JsonSerializerOptions JsonOptions = new()
        {
            DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
            WriteIndented = false
        };

        private static readonly HashSet<string> SensitiveProperties = new(StringComparer.OrdinalIgnoreCase)
        {
            "Password",
            "PasswordHash",
            "RefreshToken",
            "RefreshTokenExpirtation",
            "RefreshTokenExpiration",
            "SecurityStamp",
            "ConcurrencyStamp"
        };

        private static readonly ConcurrentDictionary<Type, PropertyInfo[]> ScalarPropertiesCache = new();

        /// <summary>
        /// Snapshots the scalar state of an entity (or a collection of entities)
        /// before it is mutated, so it can later be diffed with <see cref="BuildUpdate"/>.
        /// </summary>
        public static AuditSnapshot Capture(object? entity)
        {
            if (entity is null)
            {
                return new AuditSnapshot(false, Array.Empty<Dictionary<string, object?>>());
            }

            if (entity is IEnumerable enumerable && entity is not string)
            {
                var rows = new List<Dictionary<string, object?>>();
                foreach (var item in enumerable)
                {
                    if (item is null)
                    {
                        continue;
                    }
                    rows.Add(CaptureRow(item));
                }
                return new AuditSnapshot(true, rows);
            }

            return new AuditSnapshot(false, new[] { CaptureRow(entity) });
        }

        /// <summary>Full (masked) snapshot of an entity, used for Create/Delete actions.</summary>
        public static string BuildCreate(object? entity) => BuildFromSnapshot(Capture(entity));

        /// <summary>Full (masked) snapshot of an entity, used for Delete actions.</summary>
        public static string BuildDelete(object? entity) => BuildFromSnapshot(Capture(entity));

        /// <summary>Serializes a previously captured snapshot, masking sensitive fields.</summary>
        public static string BuildFromSnapshot(AuditSnapshot snapshot)
        {
            if (snapshot.Rows.Count == 0)
            {
                return "{}";
            }

            if (!snapshot.IsCollection)
            {
                return JsonSerializer.Serialize(MaskRow(snapshot.Rows[0]), JsonOptions);
            }

            return JsonSerializer.Serialize(snapshot.Rows.Select(MaskRow).ToList(), JsonOptions);
        }

        /// <summary>
        /// Diffs a snapshot taken before mutation against the current entity state.
        /// Only changed properties (+ identity keys) are returned; sensitive fields
        /// are reported as masked values when they changed.
        /// </summary>
        public static (string OldValues, string NewValues) BuildUpdate(AuditSnapshot oldSnapshot, object? newEntity)
        {
            var newSnapshot = Capture(newEntity);

            if (!oldSnapshot.IsCollection && !newSnapshot.IsCollection)
            {
                var oldRow = oldSnapshot.Rows.Count > 0
                    ? oldSnapshot.Rows[0]
                    : new Dictionary<string, object?>(StringComparer.Ordinal);
                var newRow = newSnapshot.Rows.Count > 0
                    ? newSnapshot.Rows[0]
                    : new Dictionary<string, object?>(StringComparer.Ordinal);

                var (oldChanged, newChanged) = DiffRow(oldRow, newRow);
                return (JsonSerializer.Serialize(oldChanged, JsonOptions), JsonSerializer.Serialize(newChanged, JsonOptions));
            }

            var oldOutput = new List<Dictionary<string, object?>>();
            var newOutput = new List<Dictionary<string, object?>>();
            var rowCount = Math.Max(oldSnapshot.Rows.Count, newSnapshot.Rows.Count);

            for (var i = 0; i < rowCount; i++)
            {
                var oldRow = i < oldSnapshot.Rows.Count
                    ? oldSnapshot.Rows[i]
                    : new Dictionary<string, object?>(StringComparer.Ordinal);
                var newRow = i < newSnapshot.Rows.Count
                    ? newSnapshot.Rows[i]
                    : new Dictionary<string, object?>(StringComparer.Ordinal);

                var (oldChanged, newChanged) = DiffRow(oldRow, newRow);
                if (oldChanged.Count == 0 && newChanged.Count == 0)
                {
                    continue;
                }

                oldOutput.Add(oldChanged);
                newOutput.Add(newChanged);
            }

            return (JsonSerializer.Serialize(oldOutput, JsonOptions), JsonSerializer.Serialize(newOutput, JsonOptions));
        }

        private static Dictionary<string, object?> CaptureRow(object entity)
        {
            var properties = GetScalarProperties(entity.GetType());
            var row = new Dictionary<string, object?>(properties.Length, StringComparer.Ordinal);

            foreach (var property in properties)
            {
                try
                {
                    row[property.Name] = property.GetValue(entity);
                }
                catch
                {
                    // Ignore properties that cannot be read (e.g. lazy-load failures).
                }
            }

            return row;
        }

        private static (Dictionary<string, object?> Old, Dictionary<string, object?> New) DiffRow(
            Dictionary<string, object?> oldRow,
            Dictionary<string, object?> newRow)
        {
            var oldOutput = new Dictionary<string, object?>(StringComparer.Ordinal);
            var newOutput = new Dictionary<string, object?>(StringComparer.Ordinal);

            var keys = new HashSet<string>(oldRow.Keys, StringComparer.Ordinal);
            foreach (var key in newRow.Keys)
            {
                keys.Add(key);
            }

            foreach (var key in keys)
            {
                oldRow.TryGetValue(key, out var oldValue);
                newRow.TryGetValue(key, out var newValue);

                var changed = !Equals(oldValue, newValue);
                if (!changed && !IsIdentity(key))
                {
                    continue;
                }

                if (changed && IsSensitive(key))
                {
                    oldOutput[key] = oldValue is null ? null : MaskedValue;
                    newOutput[key] = newValue is null ? null : MaskedValue;
                    continue;
                }

                oldOutput[key] = Truncate(oldValue);
                newOutput[key] = Truncate(newValue);
            }

            return (oldOutput, newOutput);
        }

        private static Dictionary<string, object?> MaskRow(Dictionary<string, object?> row)
        {
            var masked = new Dictionary<string, object?>(row.Count, StringComparer.Ordinal);
            foreach (var (key, value) in row)
            {
                if (IsSensitive(key))
                {
                    if (value is not null)
                    {
                        masked[key] = MaskedValue;
                    }
                    continue;
                }

                masked[key] = Truncate(value);
            }
            return masked;
        }

        private static PropertyInfo[] GetScalarProperties(Type type) =>
            ScalarPropertiesCache.GetOrAdd(type, static t => t
                .GetProperties(BindingFlags.Public | BindingFlags.Instance)
                .Where(p => p.CanRead && p.GetIndexParameters().Length == 0 && IsScalar(p.PropertyType))
                .ToArray());

        private static bool IsScalar(Type type)
        {
            var underlying = Nullable.GetUnderlyingType(type) ?? type;

            return underlying.IsPrimitive
                || underlying.IsEnum
                || underlying == typeof(string)
                || underlying == typeof(decimal)
                || underlying == typeof(Guid)
                || underlying == typeof(DateTime)
                || underlying == typeof(DateTimeOffset)
                || underlying == typeof(TimeSpan)
                || underlying == typeof(DateOnly)
                || underlying == typeof(TimeOnly);
        }

        private static bool IsSensitive(string propertyName) => SensitiveProperties.Contains(propertyName);

        private static bool IsIdentity(string propertyName) =>
            propertyName == "Id"
            || propertyName.EndsWith("ID", StringComparison.Ordinal)
            || propertyName.EndsWith("Id", StringComparison.Ordinal);

        private static object? Truncate(object? value)
        {
            if (value is string text && text.Length > MaxStringLength)
            {
                return text[..MaxStringLength] + "…";
            }
            return value;
        }
    }

    /// <summary>Immutable snapshot of an entity's scalar properties.</summary>
    public sealed class AuditSnapshot
    {
        internal AuditSnapshot(bool isCollection, IReadOnlyList<Dictionary<string, object?>> rows)
        {
            IsCollection = isCollection;
            Rows = rows;
        }

        internal bool IsCollection { get; }

        internal IReadOnlyList<Dictionary<string, object?>> Rows { get; }
    }
}
