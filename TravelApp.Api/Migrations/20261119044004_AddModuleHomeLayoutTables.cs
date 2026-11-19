using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace TravelApp.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddModuleHomeLayoutTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
-- 1. TransferServices optional columns
IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'Badge')
    ALTER TABLE [TransferServices] ADD [Badge] nvarchar(max) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'Currency')
    ALTER TABLE [TransferServices] ADD [Currency] nvarchar(max) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'Distance')
    ALTER TABLE [TransferServices] ADD [Distance] nvarchar(max) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'DistanceKm')
    ALTER TABLE [TransferServices] ADD [DistanceKm] int NOT NULL DEFAULT 0;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'DriverLanguages')
    ALTER TABLE [TransferServices] ADD [DriverLanguages] nvarchar(max) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'Duration')
    ALTER TABLE [TransferServices] ADD [Duration] nvarchar(max) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'DurationMinutes')
    ALTER TABLE [TransferServices] ADD [DurationMinutes] int NOT NULL DEFAULT 0;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'Exclusions')
    ALTER TABLE [TransferServices] ADD [Exclusions] nvarchar(max) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'Faqs')
    ALTER TABLE [TransferServices] ADD [Faqs] nvarchar(max) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'FlightTracking')
    ALTER TABLE [TransferServices] ADD [FlightTracking] bit NOT NULL DEFAULT 0;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'FreeWaitingMinutes')
    ALTER TABLE [TransferServices] ADD [FreeWaitingMinutes] int NOT NULL DEFAULT 0;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'From')
    ALTER TABLE [TransferServices] ADD [From] nvarchar(max) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'Inclusions')
    ALTER TABLE [TransferServices] ADD [Inclusions] nvarchar(max) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'MeetAndGreet')
    ALTER TABLE [TransferServices] ADD [MeetAndGreet] bit NOT NULL DEFAULT 0;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'Price')
    ALTER TABLE [TransferServices] ADD [Price] decimal(18,2) NOT NULL DEFAULT 0;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'To')
    ALTER TABLE [TransferServices] ADD [To] nvarchar(max) NULL;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'TollsIncluded')
    ALTER TABLE [TransferServices] ADD [TollsIncluded] bit NOT NULL DEFAULT 0;

IF NOT EXISTS (SELECT 1 FROM sys.columns WHERE object_id = OBJECT_ID(N'[TransferServices]') AND name = N'TransferType')
    ALTER TABLE [TransferServices] ADD [TransferType] nvarchar(max) NULL;

-- 2. Media Master Tables
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'BuildPackageMedias')
BEGIN
    CREATE TABLE [BuildPackageMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'CruiseMedias')
BEGIN
    CREATE TABLE [CruiseMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'FlightMedias')
BEGIN
    CREATE TABLE [FlightMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'HotelMedias')
BEGIN
    CREATE TABLE [HotelMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'LocationImages')
BEGIN
    CREATE TABLE [LocationImages] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Destination] nvarchar(max) NOT NULL,
        [Category] nvarchar(max) NOT NULL,
        [ImageUrl] nvarchar(max) NOT NULL,
        [Caption] nvarchar(max) NOT NULL,
        [Source] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'PackageMedias')
BEGIN
    CREATE TABLE [PackageMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'RestaurantMedias')
BEGIN
    CREATE TABLE [RestaurantMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'TourMedias')
BEGIN
    CREATE TABLE [TourMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'TransferVehicleMedias')
BEGIN
    CREATE TABLE [TransferVehicleMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'Vehicles')
BEGIN
    CREATE TABLE [Vehicles] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Name] nvarchar(max) NOT NULL,
        [Category] nvarchar(max) NOT NULL,
        [Seats] int NOT NULL,
        [Luggage] int NOT NULL,
        [Ac] bit NOT NULL,
        [Image] nvarchar(max) NOT NULL,
        [Gallery] nvarchar(max) NOT NULL,
        [Features] nvarchar(max) NOT NULL,
        [BaseRatePerKm] decimal(18,2) NOT NULL,
        [MinimumFare] decimal(18,2) NOT NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'VisaMedias')
BEGIN
    CREATE TABLE [VisaMedias] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [EntityId] nvarchar(450) NOT NULL,
        [Module] nvarchar(max) NOT NULL,
        [Role] nvarchar(max) NOT NULL,
        [SortOrder] int NOT NULL,
        [Url] nvarchar(max) NOT NULL,
        [Alt] nvarchar(max) NOT NULL,
        [Subject] nvarchar(max) NOT NULL
    );
END

-- 3. Module Home Layout Tables
IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'ModuleHomeSections')
BEGIN
    CREATE TABLE [ModuleHomeSections] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [Type] nvarchar(32) NOT NULL,
        [Title] nvarchar(256) NOT NULL,
        [Subtitle] nvarchar(512) NOT NULL,
        [Order] int NOT NULL,
        [Theme] nvarchar(64) NULL,
        [CardType] nvarchar(32) NOT NULL,
        [DataSourceEndpoint] nvarchar(256) NOT NULL,
        [DataSourceParams] nvarchar(max) NULL,
        [ExpandBy] nvarchar(64) NULL,
        [ExpandTop] int NULL,
        [ExpandTitleTemplate] nvarchar(256) NULL,
        [MinItems] int NOT NULL DEFAULT 3,
        [ViewAllHref] nvarchar(256) NULL,
        [IsActive] bit NOT NULL DEFAULT 1
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_ModuleHomeSections_Module')
BEGIN
    CREATE INDEX [IX_ModuleHomeSections_Module] ON [ModuleHomeSections] ([Module]);
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'ModuleSearchFields')
BEGIN
    CREATE TABLE [ModuleSearchFields] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [Key] nvarchar(64) NOT NULL,
        [Type] nvarchar(32) NOT NULL,
        [Label] nvarchar(128) NOT NULL,
        [Placeholder] nvarchar(256) NULL,
        [Required] bit NOT NULL DEFAULT 0,
        [DataSource] nvarchar(256) NULL,
        [OptionsJson] nvarchar(max) NULL,
        [DefaultRule] nvarchar(128) NULL,
        [MinRule] nvarchar(128) NULL,
        [Group] nvarchar(64) NULL,
        [Order] int NOT NULL DEFAULT 0,
        [SwapWith] nvarchar(64) NULL
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_ModuleSearchFields_Module')
BEGIN
    CREATE INDEX [IX_ModuleSearchFields_Module] ON [ModuleSearchFields] ([Module]);
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'ModuleFeatureCards')
BEGIN
    CREATE TABLE [ModuleFeatureCards] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [Icon] nvarchar(16) NOT NULL,
        [Title] nvarchar(128) NOT NULL,
        [Text] nvarchar(512) NOT NULL,
        [ColorToken] nvarchar(64) NULL,
        [Order] int NOT NULL DEFAULT 0
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_ModuleFeatureCards_Module')
BEGIN
    CREATE INDEX [IX_ModuleFeatureCards_Module] ON [ModuleFeatureCards] ([Module]);
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'ModuleLinkGroups')
BEGIN
    CREATE TABLE [ModuleLinkGroups] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [GroupTitle] nvarchar(128) NOT NULL,
        [Order] int NOT NULL DEFAULT 0
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_ModuleLinkGroups_Module')
BEGIN
    CREATE INDEX [IX_ModuleLinkGroups_Module] ON [ModuleLinkGroups] ([Module]);
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'ModuleLinks')
BEGIN
    CREATE TABLE [ModuleLinks] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [GroupTitle] nvarchar(128) NULL,
        [Label] nvarchar(128) NOT NULL,
        [Href] nvarchar(256) NOT NULL,
        [Order] int NOT NULL DEFAULT 0,
        [ModuleLinkGroupId] nvarchar(450) NULL CONSTRAINT [FK_ModuleLinks_ModuleLinkGroups_ModuleLinkGroupId] FOREIGN KEY REFERENCES [ModuleLinkGroups]([Id]) ON DELETE CASCADE
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_ModuleLinks_Module')
BEGIN
    CREATE INDEX [IX_ModuleLinks_Module] ON [ModuleLinks] ([Module]);
END

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_ModuleLinks_ModuleLinkGroupId')
BEGIN
    CREATE INDEX [IX_ModuleLinks_ModuleLinkGroupId] ON [ModuleLinks] ([ModuleLinkGroupId]);
END

IF NOT EXISTS (SELECT 1 FROM sys.tables WHERE name = N'ModuleBanners')
BEGIN
    CREATE TABLE [ModuleBanners] (
        [Id] nvarchar(450) NOT NULL PRIMARY KEY,
        [Module] nvarchar(32) NOT NULL,
        [ImageUrl] nvarchar(512) NOT NULL,
        [Title] nvarchar(256) NOT NULL,
        [Href] nvarchar(256) NOT NULL,
        [Order] int NOT NULL DEFAULT 0
    );
END

IF NOT EXISTS (SELECT 1 FROM sys.indexes WHERE name = N'IX_ModuleBanners_Module')
BEGIN
    CREATE INDEX [IX_ModuleBanners_Module] ON [ModuleBanners] ([Module]);
END
");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
IF OBJECT_ID(N'[ModuleBanners]', N'U') IS NOT NULL DROP TABLE [ModuleBanners];
IF OBJECT_ID(N'[ModuleLinks]', N'U') IS NOT NULL DROP TABLE [ModuleLinks];
IF OBJECT_ID(N'[ModuleLinkGroups]', N'U') IS NOT NULL DROP TABLE [ModuleLinkGroups];
IF OBJECT_ID(N'[ModuleFeatureCards]', N'U') IS NOT NULL DROP TABLE [ModuleFeatureCards];
IF OBJECT_ID(N'[ModuleSearchFields]', N'U') IS NOT NULL DROP TABLE [ModuleSearchFields];
IF OBJECT_ID(N'[ModuleHomeSections]', N'U') IS NOT NULL DROP TABLE [ModuleHomeSections];
");
        }
    }
}
