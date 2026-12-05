using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Microservice_Audit.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddAuditIndexesAndCheckConstraint : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<string>(
                name: "ActionType",
                table: "Audit",
                type: "nvarchar(450)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.CreateIndex(
                name: "IX_Audit_ActionType",
                table: "Audit",
                column: "ActionType");

            migrationBuilder.CreateIndex(
                name: "IX_Audit_CreatedAt",
                table: "Audit",
                column: "CreatedAt",
                descending: new bool[0]);

            migrationBuilder.CreateIndex(
                name: "IX_Audit_CreatedByUser",
                table: "Audit",
                column: "CreatedByUser");

            migrationBuilder.CreateIndex(
                name: "IX_Audit_EntityName",
                table: "Audit",
                column: "EntityName");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Audit_ActionType",
                table: "Audit",
                sql: "[ActionType] IN ('Create', 'Update', 'Delete', 'Login', 'Logout', 'Register', 'ChangePassword', 'ResetPassword', 'AssignRole', 'RemoveRole', 'Blocked', 'Approve', 'Reject', 'Submit', 'Cancel', 'Complete', 'Archive', 'Restore', 'SoftDelete', 'HardDelete', 'StatusChanged', 'FailedAttempt', 'UnauthorizedAccess', 'ForbiddenAction')");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropIndex(
                name: "IX_Audit_ActionType",
                table: "Audit");

            migrationBuilder.DropIndex(
                name: "IX_Audit_CreatedAt",
                table: "Audit");

            migrationBuilder.DropIndex(
                name: "IX_Audit_CreatedByUser",
                table: "Audit");

            migrationBuilder.DropIndex(
                name: "IX_Audit_EntityName",
                table: "Audit");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Audit_ActionType",
                table: "Audit");

            migrationBuilder.AlterColumn<string>(
                name: "ActionType",
                table: "Audit",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(450)");
        }
    }
}
