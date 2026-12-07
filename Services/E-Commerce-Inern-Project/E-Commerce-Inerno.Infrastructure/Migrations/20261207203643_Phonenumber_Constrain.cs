using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace E_Commerce_Inerno.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class Phonenumber_Constrain : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "PhoneNumber",
                table: "ApplicationUser",
                type: "nvarchar(13)",
                maxLength: 13,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_ApplicationUser_PhoneNumber",
                table: "ApplicationUser",
                column: "PhoneNumber",
                unique: true,
                filter: "[PhoneNumber] IS NOT NULL");

            migrationBuilder.AddCheckConstraint(
                name: "CK_ApplicationUser_PhoneNumber",
                table: "ApplicationUser",
                sql: "LEN([PhoneNumber]) = 13 AND LEFT([PhoneNumber], 3) = '+20' AND SUBSTRING([PhoneNumber], 4, 1) = '1' AND SUBSTRING([PhoneNumber], 5, 1) IN ('0', '1', '2', '5') AND [PhoneNumber] NOT LIKE '%[^0-9+]%'");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_ApplicationUser_PhoneNumber",
                table: "ApplicationUser");

            migrationBuilder.DropCheckConstraint(
                name: "CK_ApplicationUser_PhoneNumber",
                table: "ApplicationUser");

            migrationBuilder.AlterColumn<string>(
                name: "PhoneNumber",
                table: "ApplicationUser",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(13)",
                oldMaxLength: 13,
                oldNullable: true);
        }
    }
}
