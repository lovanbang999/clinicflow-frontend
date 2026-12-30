// Service info returned inside doctor profile
export interface DoctorServiceItem {
  id: string;
  name: string;
  category: string | null;
}

// Frontend Doctor type
export interface Doctor {
  id: string;
  fullName: string;
  avatar?: string;
  gender?: string;
  specialties: string[];
  qualifications: string[];
  yearsOfExperience: number;
  rating: number;
  reviewCount: number;
  bio?: string;
  consultationFee?: number | null;
  services: DoctorServiceItem[]; // Services this doctor can perform
  isActive: boolean;
  workingHours?: Array<{
    dayOfWeek: string;
    startTime: string;
    endTime: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

// Backend response types
export interface DoctorProfile {
  specialties: string[];
  qualifications: string[];
  yearsOfExperience: number;
  bio?: string;
  consultationFee?: number | null;
  rating: number;
  reviewCount: number;
  roomId?: string | null;
  room?: {
    id: string;
    name: string;
  } | null;
  // Nested services from DoctorService join table
  services?: Array<{
    service: DoctorServiceItem;
  }>;
}

export interface PublicDoctor {
  id: string;
  fullName: string;
  avatar?: string;
  gender?: string;
  isActive: boolean;
  workingHours?: Array<{
    dayOfWeek: string;
    startTime: string;
    endTime: string;
  }>;
  createdAt: string;
  updatedAt: string;
  doctorProfile?: DoctorProfile;
}

export interface DoctorsListResponse {
  users: PublicDoctor[];
  pagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
