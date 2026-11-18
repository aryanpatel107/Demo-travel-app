import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const mediaDir = path.join(rootDir, 'data', 'media');
const csharpFile = path.join(rootDir, 'TravelApp.Api', 'Data', 'DbInitializer.Media.cs');

function esc(str) {
  return (str || '').replace(/\\/g, '\\\\').replace(/"/g, '""');
}

let cs = `using Microsoft.EntityFrameworkCore;
using TravelApp.Api.Models;

namespace TravelApp.Api.Data;

public static partial class DbInitializer
{
    public static void SeedModuleMedia(AppDbContext db)
    {
        try
        {
            var ensureMediaSql = @"
                IF OBJECT_ID('TourMedias', 'U') IS NULL CREATE TABLE TourMedias (Id NVARCHAR(450) PRIMARY KEY, EntityId NVARCHAR(450) NOT NULL, Module NVARCHAR(MAX) NOT NULL, Role NVARCHAR(MAX) NOT NULL, SortOrder INT NOT NULL, Url NVARCHAR(MAX) NOT NULL, Alt NVARCHAR(MAX) NOT NULL, Subject NVARCHAR(MAX) NOT NULL);
                IF OBJECT_ID('TransferVehicleMedias', 'U') IS NULL CREATE TABLE TransferVehicleMedias (Id NVARCHAR(450) PRIMARY KEY, EntityId NVARCHAR(450) NOT NULL, Module NVARCHAR(MAX) NOT NULL, Role NVARCHAR(MAX) NOT NULL, SortOrder INT NOT NULL, Url NVARCHAR(MAX) NOT NULL, Alt NVARCHAR(MAX) NOT NULL, Subject NVARCHAR(MAX) NOT NULL);
                IF OBJECT_ID('PackageMedias', 'U') IS NULL CREATE TABLE PackageMedias (Id NVARCHAR(450) PRIMARY KEY, EntityId NVARCHAR(450) NOT NULL, Module NVARCHAR(MAX) NOT NULL, Role NVARCHAR(MAX) NOT NULL, SortOrder INT NOT NULL, Url NVARCHAR(MAX) NOT NULL, Alt NVARCHAR(MAX) NOT NULL, Subject NVARCHAR(MAX) NOT NULL);
                IF OBJECT_ID('HotelMedias', 'U') IS NULL CREATE TABLE HotelMedias (Id NVARCHAR(450) PRIMARY KEY, EntityId NVARCHAR(450) NOT NULL, Module NVARCHAR(MAX) NOT NULL, Role NVARCHAR(MAX) NOT NULL, SortOrder INT NOT NULL, Url NVARCHAR(MAX) NOT NULL, Alt NVARCHAR(MAX) NOT NULL, Subject NVARCHAR(MAX) NOT NULL);
                IF OBJECT_ID('FlightMedias', 'U') IS NULL CREATE TABLE FlightMedias (Id NVARCHAR(450) PRIMARY KEY, EntityId NVARCHAR(450) NOT NULL, Module NVARCHAR(MAX) NOT NULL, Role NVARCHAR(MAX) NOT NULL, SortOrder INT NOT NULL, Url NVARCHAR(MAX) NOT NULL, Alt NVARCHAR(MAX) NOT NULL, Subject NVARCHAR(MAX) NOT NULL);
                IF OBJECT_ID('VisaMedias', 'U') IS NULL CREATE TABLE VisaMedias (Id NVARCHAR(450) PRIMARY KEY, EntityId NVARCHAR(450) NOT NULL, Module NVARCHAR(MAX) NOT NULL, Role NVARCHAR(MAX) NOT NULL, SortOrder INT NOT NULL, Url NVARCHAR(MAX) NOT NULL, Alt NVARCHAR(MAX) NOT NULL, Subject NVARCHAR(MAX) NOT NULL);
                IF OBJECT_ID('RestaurantMedias', 'U') IS NULL CREATE TABLE RestaurantMedias (Id NVARCHAR(450) PRIMARY KEY, EntityId NVARCHAR(450) NOT NULL, Module NVARCHAR(MAX) NOT NULL, Role NVARCHAR(MAX) NOT NULL, SortOrder INT NOT NULL, Url NVARCHAR(MAX) NOT NULL, Alt NVARCHAR(MAX) NOT NULL, Subject NVARCHAR(MAX) NOT NULL);
                IF OBJECT_ID('CruiseMedias', 'U') IS NULL CREATE TABLE CruiseMedias (Id NVARCHAR(450) PRIMARY KEY, EntityId NVARCHAR(450) NOT NULL, Module NVARCHAR(MAX) NOT NULL, Role NVARCHAR(MAX) NOT NULL, SortOrder INT NOT NULL, Url NVARCHAR(MAX) NOT NULL, Alt NVARCHAR(MAX) NOT NULL, Subject NVARCHAR(MAX) NOT NULL);
                IF OBJECT_ID('BuildPackageMedias', 'U') IS NULL CREATE TABLE BuildPackageMedias (Id NVARCHAR(450) PRIMARY KEY, EntityId NVARCHAR(450) NOT NULL, Module NVARCHAR(MAX) NOT NULL, Role NVARCHAR(MAX) NOT NULL, SortOrder INT NOT NULL, Url NVARCHAR(MAX) NOT NULL, Alt NVARCHAR(MAX) NOT NULL, Subject NVARCHAR(MAX) NOT NULL);
                IF OBJECT_ID('LocationImages', 'U') IS NULL CREATE TABLE LocationImages (Id NVARCHAR(450) PRIMARY KEY, DestinationKey NVARCHAR(450) NOT NULL, Name NVARCHAR(MAX) NOT NULL, Country NVARCHAR(MAX) NOT NULL, Url NVARCHAR(MAX) NOT NULL, Alt NVARCHAR(MAX) NOT NULL, Description NVARCHAR(MAX) NOT NULL);
            ";
            db.Database.ExecuteSqlRaw(ensureMediaSql);
        }
        catch { }

        // 1. Tours
        var tourMediaList = new List<TourMedia>
        {
`;

const tours = JSON.parse(fs.readFileSync(path.join(mediaDir, 'tours-media.json'), 'utf8'));
tours.forEach(m => {
  cs += `            new TourMedia { Id = @"${esc(m.id)}", EntityId = @"${esc(m.entityId)}", Module = @"TOUR", Role = @"${esc(m.role)}", SortOrder = ${m.sortOrder}, Url = @"${esc(m.url)}", Alt = @"${esc(m.alt)}", Subject = @"${esc(m.subject)}" },\n`;
});

cs += `        };
        var existingTourMedia = db.TourMedias.Select(m => m.Id).ToHashSet();
        foreach (var m in tourMediaList)
        {
            if (!existingTourMedia.Contains(m.Id)) db.TourMedias.Add(m);
        }

        // 2. Transfers
        var transferMediaList = new List<TransferVehicleMedia>
        {
`;

const transfers = JSON.parse(fs.readFileSync(path.join(mediaDir, 'transfers-media.json'), 'utf8'));
transfers.forEach(m => {
  cs += `            new TransferVehicleMedia { Id = @"${esc(m.id)}", EntityId = @"${esc(m.entityId)}", Module = @"TRANSFER", Role = @"${esc(m.role)}", SortOrder = ${m.sortOrder}, Url = @"${esc(m.url)}", Alt = @"${esc(m.alt)}", Subject = @"${esc(m.subject)}" },\n`;
});

cs += `        };
        var existingTransferMedia = db.TransferVehicleMedias.Select(m => m.Id).ToHashSet();
        foreach (var m in transferMediaList)
        {
            if (!existingTransferMedia.Contains(m.Id)) db.TransferVehicleMedias.Add(m);
        }

        // 3. Packages
        var packageMediaList = new List<PackageMedia>
        {
`;

const packages = JSON.parse(fs.readFileSync(path.join(mediaDir, 'packages-media.json'), 'utf8'));
packages.forEach(m => {
  cs += `            new PackageMedia { Id = @"${esc(m.id)}", EntityId = @"${esc(m.entityId)}", Module = @"PACKAGE", Role = @"${esc(m.role)}", SortOrder = ${m.sortOrder}, Url = @"${esc(m.url)}", Alt = @"${esc(m.alt)}", Subject = @"${esc(m.subject)}" },\n`;
});

cs += `        };
        var existingPackageMedia = db.PackageMedias.Select(m => m.Id).ToHashSet();
        foreach (var m in packageMediaList)
        {
            if (!existingPackageMedia.Contains(m.Id)) db.PackageMedias.Add(m);
        }

        // 4. Hotels
        var hotelMediaList = new List<HotelMedia>
        {
`;

const hotels = JSON.parse(fs.readFileSync(path.join(mediaDir, 'hotels-media.json'), 'utf8'));
hotels.forEach(m => {
  cs += `            new HotelMedia { Id = @"${esc(m.id)}", EntityId = @"${esc(m.entityId)}", Module = @"HOTEL", Role = @"${esc(m.role)}", SortOrder = ${m.sortOrder}, Url = @"${esc(m.url)}", Alt = @"${esc(m.alt)}", Subject = @"${esc(m.subject)}" },\n`;
});

cs += `        };
        var existingHotelMedia = db.HotelMedias.Select(m => m.Id).ToHashSet();
        foreach (var m in hotelMediaList)
        {
            if (!existingHotelMedia.Contains(m.Id)) db.HotelMedias.Add(m);
        }

        // 5. Flights
        var flightMediaList = new List<FlightMedia>
        {
`;

const flights = JSON.parse(fs.readFileSync(path.join(mediaDir, 'flights-media.json'), 'utf8'));
flights.forEach(m => {
  cs += `            new FlightMedia { Id = @"${esc(m.id)}", EntityId = @"${esc(m.entityId)}", Module = @"FLIGHT", Role = @"${esc(m.role)}", SortOrder = ${m.sortOrder}, Url = @"${esc(m.url)}", Alt = @"${esc(m.alt)}", Subject = @"${esc(m.subject)}" },\n`;
});

cs += `        };
        var existingFlightMedia = db.FlightMedias.Select(m => m.Id).ToHashSet();
        foreach (var m in flightMediaList)
        {
            if (!existingFlightMedia.Contains(m.Id)) db.FlightMedias.Add(m);
        }

        // 6. Visas
        var visaMediaList = new List<VisaMedia>
        {
`;

const visas = JSON.parse(fs.readFileSync(path.join(mediaDir, 'visas-media.json'), 'utf8'));
visas.forEach(m => {
  cs += `            new VisaMedia { Id = @"${esc(m.id)}", EntityId = @"${esc(m.entityId)}", Module = @"VISA", Role = @"${esc(m.role)}", SortOrder = ${m.sortOrder}, Url = @"${esc(m.url)}", Alt = @"${esc(m.alt)}", Subject = @"${esc(m.subject)}" },\n`;
});

cs += `        };
        var existingVisaMedia = db.VisaMedias.Select(m => m.Id).ToHashSet();
        foreach (var m in visaMediaList)
        {
            if (!existingVisaMedia.Contains(m.Id)) db.VisaMedias.Add(m);
        }

        // 7. Restaurants
        var restaurantMediaList = new List<RestaurantMedia>
        {
`;

const restaurants = JSON.parse(fs.readFileSync(path.join(mediaDir, 'restaurants-media.json'), 'utf8'));
restaurants.forEach(m => {
  cs += `            new RestaurantMedia { Id = @"${esc(m.id)}", EntityId = @"${esc(m.entityId)}", Module = @"RESTAURANT", Role = @"${esc(m.role)}", SortOrder = ${m.sortOrder}, Url = @"${esc(m.url)}", Alt = @"${esc(m.alt)}", Subject = @"${esc(m.subject)}" },\n`;
});

cs += `        };
        var existingRestMedia = db.RestaurantMedias.Select(m => m.Id).ToHashSet();
        foreach (var m in restaurantMediaList)
        {
            if (!existingRestMedia.Contains(m.Id)) db.RestaurantMedias.Add(m);
        }

        // 8. Cruises
        var cruiseMediaList = new List<CruiseMedia>
        {
`;

const cruises = JSON.parse(fs.readFileSync(path.join(mediaDir, 'cruises-media.json'), 'utf8'));
cruises.forEach(m => {
  cs += `            new CruiseMedia { Id = @"${esc(m.id)}", EntityId = @"${esc(m.entityId)}", Module = @"CRUISE", Role = @"${esc(m.role)}", SortOrder = ${m.sortOrder}, Url = @"${esc(m.url)}", Alt = @"${esc(m.alt)}", Subject = @"${esc(m.subject)}" },\n`;
});

cs += `        };
        var existingCruiseMedia = db.CruiseMedias.Select(m => m.Id).ToHashSet();
        foreach (var m in cruiseMediaList)
        {
            if (!existingCruiseMedia.Contains(m.Id)) db.CruiseMedias.Add(m);
        }

        // 9. BuildPackages
        var bpMediaList = new List<BuildPackageMedia>
        {
`;

const bps = JSON.parse(fs.readFileSync(path.join(mediaDir, 'build-packages-media.json'), 'utf8'));
bps.forEach(m => {
  cs += `            new BuildPackageMedia { Id = @"${esc(m.id)}", EntityId = @"${esc(m.entityId)}", Module = @"BUILDPACKAGE", Role = @"${esc(m.role)}", SortOrder = ${m.sortOrder}, Url = @"${esc(m.url)}", Alt = @"${esc(m.alt)}", Subject = @"${esc(m.subject)}" },\n`;
});

cs += `        };
        var existingBpMedia = db.BuildPackageMedias.Select(m => m.Id).ToHashSet();
        foreach (var m in bpMediaList)
        {
            if (!existingBpMedia.Contains(m.Id)) db.BuildPackageMedias.Add(m);
        }
    }

    public static void SeedLocationImages(AppDbContext db)
    {
        var locationList = new List<LocationImage>
        {
`;

const locs = JSON.parse(fs.readFileSync(path.join(mediaDir, 'location-images.json'), 'utf8'));
locs.forEach(l => {
  cs += `            new LocationImage { Id = @"${esc(l.id)}", DestinationKey = @"${esc(l.destinationKey)}", Name = @"${esc(l.name)}", Country = @"${esc(l.country)}", Url = @"${esc(l.url)}", Alt = @"${esc(l.alt)}", Description = @"${esc(l.description)}" },\n`;
});

cs += `        };
        var existingLocs = db.LocationImages.Select(l => l.DestinationKey).ToHashSet();
        foreach (var l in locationList)
        {
            if (!existingLocs.Contains(l.DestinationKey)) db.LocationImages.Add(l);
        }
    }
}
`;

fs.writeFileSync(csharpFile, cs, 'utf8');
console.log(`Generated ${csharpFile} successfully.`);
