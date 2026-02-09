import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export class ExternalBlob {
    getBytes(): Promise<Uint8Array<ArrayBuffer>>;
    getDirectURL(): string;
    static fromURL(url: string): ExternalBlob;
    static fromBytes(blob: Uint8Array<ArrayBuffer>): ExternalBlob;
    withUploadProgress(onProgress: (percentage: number) => void): ExternalBlob;
}
export type ShareToken = string;
export type Time = bigint;
export interface SpecialNeedsAthleteInput {
    school: string;
    name: string;
    idNumber: string;
    category: AthleteCategory;
    bibNumber: string;
}
export interface Representative {
    participantRelationship: string;
    name: string;
    idNumber: string;
    contactNumber: string;
}
export interface Registration {
    school: string;
    name: string;
    idNumber: string;
    category: AthleteCategory;
    registrationTime: Time;
    bibNumber: string;
}
export interface Need {
    description: string;
}
export interface DocumentMetadata {
    id: DocumentId;
    documentType: CustomDocumentType;
    isTemplate: boolean;
    name: string;
    schoolId: SchoolId;
    uploader: Principal;
    uploadDate: Time;
}
export interface DownloadResponse {
    contentType: string;
    blob: ExternalBlob;
    fileName: string;
}
export type Role = {
    __kind__: "admin";
    admin: null;
} | {
    __kind__: "teacher";
    teacher: null;
} | {
    __kind__: "student";
    student: Principal;
};
export interface RegistrationInput {
    school: string;
    name: string;
    idNumber: string;
    category: AthleteCategory;
    bibNumber: string;
}
export interface UpdatedM01FormData {
    participants: Array<Participant>;
    formDate: string;
    representative: Representative;
    schoolName: string;
}
export interface Program {
    participants: bigint;
    date: string;
    name: string;
}
export interface PublicDashboardData {
    schoolSummaries: Array<SchoolSummary>;
    registrations: Array<Registration>;
}
export type DocumentId = bigint;
export interface Athlete {
    id: bigint;
    runningTime?: bigint;
    raceCategory?: RaceCategory;
    school: string;
    name: string;
    athleteCategory?: AthleteCategory;
    idNumber: string;
    bibNumber: string;
}
export interface ContactInfo {
    school: string;
    name: string;
    phone: string;
    position: string;
}
export interface CategoryCount {
    count: bigint;
    category: AthleteCategory;
}
export interface Participant {
    name: string;
    idNumber: string;
    disabilityType: string;
    gender: string;
    activity: string;
}
export interface Facility {
    type: string;
    needs: string;
}
export interface DownloadRequest {
    documentId: DocumentId;
}
export interface AthleteStats {
    totalSpecialNeeds: bigint;
    totalAthletes: bigint;
    totalRaces: bigint;
}
export interface Activity {
    participants: bigint;
    name: string;
    time: string;
}
export type AltCategoryType = {
    __kind__: "raceCategory";
    raceCategory: RaceCategory;
} | {
    __kind__: "athleteCategory";
    athleteCategory: AthleteCategory;
};
export interface RaceInput {
    runningTime: bigint;
    school: string;
    name: string;
    category: RaceCategory;
}
export interface SchoolView {
    id: SchoolId;
    documents: Array<DocumentMetadata>;
    name: string;
}
export type SchoolId = bigint;
export interface SchoolSummary {
    categories: Array<CategoryCount>;
    school: string;
    totalParticipants: bigint;
}
export interface AR01FormData {
    contactInfo: ContactInfo;
    activities: Array<Activity>;
    programs: Array<Program>;
    needs: Array<Need>;
    facilities: Array<Facility>;
}
export interface UserProfile {
    role: Role;
    schoolName: string;
}
export enum AthleteCategory {
    blJuniorPerempuan = "blJuniorPerempuan",
    blJuniorLelaki = "blJuniorLelaki",
    blSeniorPerempuan = "blSeniorPerempuan",
    bpJuniorPerempuan = "bpJuniorPerempuan",
    bdSeniorLelaki = "bdSeniorLelaki",
    bpJuniorLelaki = "bpJuniorLelaki",
    bpSeniorPerempuan = "bpSeniorPerempuan",
    blSeniorLelaki = "blSeniorLelaki",
    bpSeniorLelaki = "bpSeniorLelaki",
    bdJuniorPerempuan = "bdJuniorPerempuan",
    bdSeniorPerempuan = "bdSeniorPerempuan",
    bdJuniorLelaki = "bdJuniorLelaki"
}
export enum CustomDocumentType {
    borangDeklarasiKesihatan = "borangDeklarasiKesihatan",
    borangKebenaranKenderaanGuru = "borangKebenaranKenderaanGuru",
    salinanKadPengenalan = "salinanKadPengenalan",
    borangM01 = "borangM01",
    borangR01 = "borangR01",
    salinanKadOKU = "salinanKadOKU",
    borangKebenaranVideo = "borangKebenaranVideo"
}
export enum RaceCategory {
    bl2_3LelakiJunior = "bl2_3LelakiJunior",
    bl2_3PerempuanSenior = "bl2_3PerempuanSenior",
    ldLelakiSenior = "ldLelakiSenior",
    bdLelakiJunior = "bdLelakiJunior",
    bl2_3LelakiSenior = "bl2_3LelakiSenior",
    bdPerempuanJunior = "bdPerempuanJunior",
    ldPerempuanJunior = "ldPerempuanJunior",
    bl1PerempuanTerbuka = "bl1PerempuanTerbuka",
    bl2_3PerempuanJunior = "bl2_3PerempuanJunior",
    bdLelakiSenior = "bdLelakiSenior",
    bl1LelakiTerbuka = "bl1LelakiTerbuka",
    bdPerempuanSenior = "bdPerempuanSenior",
    ldPerempuanSenior = "ldPerempuanSenior",
    ldLelakiJunior = "ldLelakiJunior"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    addRaceAthlete(input: RaceInput): Promise<bigint>;
    addSpecialNeedsAthlete(input: SpecialNeedsAthleteInput): Promise<bigint>;
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createSchool(name: string): Promise<SchoolId>;
    downloadDocument(request: DownloadRequest): Promise<DownloadResponse>;
    generatePublicShareLink(): Promise<string>;
    getAllAr01Forms(): Promise<Array<[SchoolId, AR01FormData]>>;
    getAllAthletes(): Promise<Array<Athlete>>;
    getAllM01Forms(): Promise<Array<[SchoolId, UpdatedM01FormData]>>;
    getAllRegistrations(): Promise<Array<Registration>>;
    getAllSchools(): Promise<Array<SchoolView>>;
    getAr01Form(schoolId: SchoolId): Promise<AR01FormData | null>;
    getAthleteStatistics(): Promise<AthleteStats>;
    getAthletesByCategory(category: AltCategoryType): Promise<Array<Athlete>>;
    getAthletesBySchool(school: string): Promise<Array<Athlete>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getCurrentAuthorRegistrations(): Promise<Array<Registration>>;
    getM01Form(schoolId: SchoolId): Promise<UpdatedM01FormData | null>;
    getMySchoolDocuments(): Promise<Array<DocumentMetadata>>;
    getOwnSchoolCategoryRegistrationsCount(category: AthleteCategory): Promise<bigint>;
    getPublicDashboardData(shareToken: ShareToken): Promise<PublicDashboardData>;
    getRegistrationsBySchool(school: string): Promise<Array<Registration>>;
    getSchoolCategoryRegistrationsCount(school: string, category: AthleteCategory): Promise<bigint>;
    getSchoolDocuments(schoolId: SchoolId): Promise<Array<DocumentMetadata>>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    isCallerAdmin(): Promise<boolean>;
    registerParticipant(input: RegistrationInput): Promise<string>;
    saveAr01Form(schoolId: SchoolId, formData: AR01FormData): Promise<void>;
    saveCallerUserProfile(role: Role, schoolName: string): Promise<void>;
    saveM01Form(schoolId: SchoolId, formData: UpdatedM01FormData): Promise<void>;
    uploadDocument(schoolId: SchoolId, documentType: CustomDocumentType, name: string, blob: ExternalBlob): Promise<DocumentId>;
}
