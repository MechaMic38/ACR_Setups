// ===========================================================================
// These are the types for the application. They are used to define the
// structure of the data returned by the API and the data used in the
// application.
// ===========================================================================

export interface Category {
    id: string;
    name: string;
}

export interface Location {
    id: string;
    name: string;
    description: string;
    surfaceType: string;
    presetSurfaceType: string;
    tireCompoundIds: string[];
    tires?: Tire[];
    imgBannerPath: string;
    imgBgPath: string;
}

export interface Manufacturer {
    id: string;
    name: string;
    imgPath: string;
}

export interface User {
    id: string;
    username: string;
    email: string;
    role: string;
}

export interface Vehicle {
    id: string;
    name: string;
    manufacturer: Manufacturer;
    category: Category;
    imgPath: string;
}

export interface Tire {
    id: string;
    name: string;
    description: string;
    type: string;
    surfaceConditions: string[];
}
