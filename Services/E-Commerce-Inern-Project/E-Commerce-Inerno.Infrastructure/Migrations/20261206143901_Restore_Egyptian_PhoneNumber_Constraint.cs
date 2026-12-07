using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace E_Commerce_Inerno.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class Restore_Egyptian_PhoneNumber_Constraint : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "PhoneNumber",
                table: "ApplicationUser",
                type: "nvarchar(13)",
                maxLength: 13,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)");

            migrationBuilder.AddCheckConstraint(
                name: "CK_ApplicationUser_PhoneNumber",
                table: "ApplicationUser",
                sql: "LEN([PhoneNumber]) = 13 AND LEFT([PhoneNumber], 3) = '+20' AND SUBSTRING([PhoneNumber], 4, 1) = '1' AND SUBSTRING([PhoneNumber], 5, 1) IN ('0', '1', '2', '5') AND [PhoneNumber] NOT LIKE '%[^0-9+]%'");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_ApplicationUser_PhoneNumber",
                table: "ApplicationUser");

            migrationBuilder.AlterColumn<string>(
                name: "PhoneNumber",
                table: "ApplicationUser",
                type: "nvarchar(450)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(13)",
                oldMaxLength: 13);
        }
    }
}
