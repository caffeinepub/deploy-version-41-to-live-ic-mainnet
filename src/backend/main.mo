import Map "mo:core/Map";
import Iter "mo:core/Iter";
import Nat "mo:core/Nat";
import Text "mo:core/Text";
import Array "mo:core/Array";
import Time "mo:core/Time";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Blob "mo:core/Blob";
import Random "mo:core/Random";
import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  var nextSchoolId = 1;
  var nextDocumentId = 1;
  var nextAthleteId = 1;
  var nextTeamResultId = 1;
  var nextFormId = 1;

  // Types
  type SchoolId = Nat;
  type DocumentId = Nat;
  type FormId = Nat;

  public type RaceCategory = {
    #ldLelakiSenior;
    #ldLelakiJunior;
    #ldPerempuanSenior;
    #ldPerempuanJunior;
    #bl1LelakiTerbuka;
    #bl1PerempuanTerbuka;
    #bl2_3LelakiJunior;
    #bl2_3LelakiSenior;
    #bl2_3PerempuanSenior;
    #bl2_3PerempuanJunior;
    #bdLelakiJunior;
    #bdPerempuanJunior;
    #bdLelakiSenior;
    #bdPerempuanSenior;
  };

  module RaceCategory {
    public func toText(category : RaceCategory) : Text {
      switch (category) {
        case (#ldLelakiSenior) { "LD Lelaki Senior" };
        case (#ldLelakiJunior) { "LD Lelaki Junior" };
        case (#ldPerempuanSenior) { "LD Perempuan Senior" };
        case (#ldPerempuanJunior) { "LD Perempuan Junior" };
        case (#bl1LelakiTerbuka) { "BL1 Lelaki Terbuka" };
        case (#bl1PerempuanTerbuka) { "BL1 Perempuan Terbuka" };
        case (#bl2_3LelakiJunior) { "BL 2/3 Lelaki Junior" };
        case (#bl2_3LelakiSenior) { "BL 2/3 Lelaki Senior" };
        case (#bl2_3PerempuanSenior) { "BL 2/3 Perempuan Senior" };
        case (#bl2_3PerempuanJunior) { "BL 2/3 Perempuan Junior" };
        case (#bdLelakiJunior) { "BD Lelaki Junior" };
        case (#bdPerempuanJunior) { "BD Perempuan Junior" };
        case (#bdLelakiSenior) { "BD Lelaki Senior" };
        case (#bdPerempuanSenior) { "BD Perempuan Senior" };
      };
    };
  };

  // New Athlete Category Type for Special Needs Cross Country
  public type AthleteCategory = {
    #bpJuniorLelaki;
    #bpJuniorPerempuan;
    #bpSeniorLelaki;
    #bpSeniorPerempuan;
    #blJuniorLelaki;
    #blJuniorPerempuan;
    #blSeniorLelaki;
    #blSeniorPerempuan;
    #bdJuniorLelaki;
    #bdJuniorPerempuan;
    #bdSeniorLelaki;
    #bdSeniorPerempuan;
  };

  module AthleteCategory {
    public func toText(cat : AthleteCategory) : Text {
      switch (cat) {
        case (#bpJuniorLelaki) { "BP Junior Lelaki" };
        case (#bpJuniorPerempuan) { "BP Junior Perempuan" };
        case (#bpSeniorLelaki) { "BP Senior Lelaki" };
        case (#bpSeniorPerempuan) { "BP Senior Perempuan" };
        case (#blJuniorLelaki) { "BL Junior Lelaki" };
        case (#blJuniorPerempuan) { "BL Junior Perempuan" };
        case (#blSeniorLelaki) { "BL Senior Lelaki" };
        case (#blSeniorPerempuan) { "BL Senior Perempuan" };
        case (#bdJuniorLelaki) { "BD Junior Lelaki" };
        case (#bdJuniorPerempuan) { "BD Junior Perempuan" };
        case (#bdSeniorLelaki) { "BD Senior Lelaki" };
        case (#bdSeniorPerempuan) { "BD Senior Perempuan" };
      };
    };

    public func compare(c1 : AthleteCategory, c2 : AthleteCategory) : { #less; #equal; #greater } {
      func variantIndex(cat : AthleteCategory) : Nat {
        switch (cat) {
          case (#bpJuniorLelaki) { 0 };
          case (#bpJuniorPerempuan) { 1 };
          case (#bpSeniorLelaki) { 2 };
          case (#bpSeniorPerempuan) { 3 };
          case (#blJuniorLelaki) { 4 };
          case (#blJuniorPerempuan) { 5 };
          case (#blSeniorLelaki) { 6 };
          case (#blSeniorPerempuan) { 7 };
          case (#bdJuniorLelaki) { 8 };
          case (#bdJuniorPerempuan) { 9 };
          case (#bdSeniorLelaki) { 10 };
          case (#bdSeniorPerempuan) { 11 };
        };
      };

      let v1 = variantIndex(c1);
      let v2 = variantIndex(c2);
      if (v1 < v2) { #less } else if (v1 > v2) { #greater } else { #equal };
    };
  };

  type School = {
    id : SchoolId;
    name : Text;
    owner : Principal;
  };

  type Document = {
    id : DocumentId;
    schoolId : SchoolId;
    documentType : CustomDocumentType;
    name : Text;
    uploadDate : Time.Time;
    uploader : Principal;
    blob : Storage.ExternalBlob;
  };

  type DocumentMetadata = {
    id : DocumentId;
    schoolId : SchoolId;
    documentType : CustomDocumentType;
    name : Text;
    uploadDate : Time.Time;
    uploader : Principal;
    isTemplate : Bool;
  };

  type SchoolView = {
    id : SchoolId;
    name : Text;
    documents : [DocumentMetadata];
  };

  public type Role = {
    #student : Principal;
    #admin;
    #teacher;
  };

  public type UserProfile = {
    schoolName : Text;
    role : Role;
  };

  // REFACTORED: Athlete type updated to support Merentas Desa & Special Needs categories
  public type Athlete = {
    id : Nat;
    name : Text;
    school : Text;
    bibNumber : Text; // BIB Number support for Merentas Desa & Special Needs
    idNumber : Text; // Identification Number support for Special Needs
    runningTime : ?Nat; // Running Time support for both categories
    raceCategory : ?RaceCategory; // Merentas Desa Category
    athleteCategory : ?AthleteCategory; // Special Needs Category
  };

  public type TeamResult = {
    id : Nat;
    school : Text;
    gold : Nat;
    silver : Nat;
    bronze : Nat;
  };

  public type RaceInput = {
    name : Text;
    school : Text;
    category : RaceCategory;
    runningTime : Nat;
  };

  public type SpecialNeedsAthleteInput = {
    name : Text;
    school : Text;
    bibNumber : Text;
    idNumber : Text;
    category : AthleteCategory;
  };

  public type Participant = {
    name : Text;
    idNumber : Text;
    gender : Text;
    disabilityType : Text;
    activity : Text;
  };

  public type Representative = {
    name : Text;
    idNumber : Text;
    participantRelationship : Text;
    contactNumber : Text;
  };

  public type UpdatedM01FormData = {
    participants : [Participant];
    representative : Representative;
    formDate : Text;
    schoolName : Text;
  };

  // New AR01 form data type.
  public type AR01FormData = {
    contactInfo : ContactInfo;
    activities : [Activity];
    programs : [Program];
    facilities : [Facility];
    needs : [Need];
  };

  public type ContactInfo = {
    name : Text;
    position : Text;
    school : Text;
    phone : Text;
  };

  public type Activity = {
    name : Text;
    participants : Nat;
    time : Text;
  };

  public type Program = {
    name : Text;
    participants : Nat;
    date : Text;
  };

  public type Facility = {
    type_ : Text;
    needs : Text;
  };

  public type Need = {
    description : Text;
  };

  public type CustomDocumentType = {
    #borangR01;
    #borangM01;
    #salinanKadPengenalan;
    #salinanKadOKU;
    #borangDeklarasiKesihatan;
    #borangKebenaranVideo;
    #borangKebenaranKenderaanGuru;
  };

  public type FormType = {
    #borangR01;
    #borangM01;
    #borangDeklarasiKesihatan;
    #borangKebenaranVideo;
    #borangKebenaranKenderaanGuru;
  };

  public type FieldType = {
    #text;
    #number;
    #date;
    #checkbox;
    #signature;
  };

  public type Field = {
    id : Text;
    labelText : Text;
    fieldType : FieldType;
    required : Bool;
  };

  public type FieldValue = {
    #text : Text;
    #number : Nat;
    #date : Time.Time;
    #checkbox : Bool;
    #signature : Text;
  };

  public type Form = {
    id : FormId;
    formType : FormType;
    schoolId : SchoolId;
    creator : Principal;
    fields : [Field];
    responses : [(Text, FieldValue)];
    createdAt : Time.Time;
    updatedAt : Time.Time;
    status : FormStatus;
    submissionsHistory : [(Time.Time, [(Text, FieldValue)])];
  };

  public type FormStatus = {
    #draft;
    #submitted;
    #approved;
    #rejected : Text;
  };

  public type DownloadRequest = {
    documentId : DocumentId;
  };

  public type DownloadResponse = {
    blob : Storage.ExternalBlob;
    fileName : Text;
    contentType : Text;
  };

  public type RegistrationInput = {
    idNumber : Text;
    bibNumber : Text;
    name : Text;
    school : Text;
    category : AthleteCategory;
  };

  public type Registration = {
    idNumber : Text;
    bibNumber : Text;
    name : Text;
    school : Text;
    category : AthleteCategory;
    registrationTime : Time.Time;
  };

  // Public Share Link Types
  public type ShareToken = Text;

  type ShareLink = {
    token : ShareToken;
    adminPrincipal : Principal;
    createdAt : Time.Time;
  };

  // Composite Key Type for Registrations
  public type RegistrationKey = {
    school : Text;
    category : AthleteCategory;
    idNumber : Text;
  };

  module RegistrationKey {
    public func toText(key : RegistrationKey) : Text {
      key.school # "|" # debug_show (key.category) # "|" # key.idNumber;
    };
  };

  // Persistent state variables for new Participant Registration System
  // Use composite key (school, category, idNumber)
  var registrations = Map.empty<Text, Registration>();

  // Public share links storage (admin principal -> share token)
  var shareLinks = Map.empty<Principal, ShareLink>();

  // Reverse lookup (token -> admin principal)
  var tokenToAdmin = Map.empty<ShareToken, Principal>();

  let schools = Map.empty<SchoolId, School>();
  let documents = Map.empty<DocumentId, Document>();
  // Use persistent var for athletes to support migration
  var athletes = Map.empty<Nat, Athlete>();
  let teamResults = Map.empty<Nat, TeamResult>();
  let userProfiles = Map.empty<Principal, UserProfile>();
  let m01Forms = Map.empty<SchoolId, UpdatedM01FormData>();
  var ar01Forms = Map.empty<SchoolId, AR01FormData>(); // Use persistent var
  let forms = Map.empty<FormId, Form>();

  // Blob Storage Mixin
  include MixinStorage();

  // Access Control
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // Helper function to generate secure random token
  func generateShareToken() : async ShareToken {
    let entropy = await Random.blob();
    let bytes = entropy.toArray();
    var token = "";
    for (byte in bytes.vals()) {
      token #= Nat8.toNat(byte).toText();
    };
    token;
  };

  // Helper function to verify teacher has profile for school
  func verifyTeacherHasProfile(caller : Principal, schoolName : Text) : Bool {
    switch (userProfiles.get(caller)) {
      case (null) { false };
      case (?profile) {
        switch (profile.role) {
          case (#teacher) { profile.schoolName == schoolName };
          case (_) { false };
        };
      };
    };
  };

  // Helper function to check if caller can access school resources
  // Returns true if caller is admin OR teacher with matching school profile
  func canAccessSchool(caller : Principal, schoolName : Text) : Bool {
    if (AccessControl.isAdmin(accessControlState, caller)) {
      return true;
    };
    verifyTeacherHasProfile(caller, schoolName);
  };

  // Helper function to get school name from schoolId
  func getSchoolNameById(schoolId : SchoolId) : ?Text {
    switch (schools.get(schoolId)) {
      case (null) { null };
      case (?school) { ?school.name };
    };
  };

  // User Profile APIs
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view profiles");
    };
    if (AccessControl.isAdmin(accessControlState, caller) or caller == user) {
      userProfiles.get(user);
    } else {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(role : Role, schoolName : Text) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can save profiles");
    };
    userProfiles.add(caller, { schoolName; role });
  };

  public type PublicDashboardData = {
    registrations : [Registration];
    schoolSummaries : [SchoolSummary];
  };

  public type SchoolSummary = {
    school : Text;
    categories : [CategoryCount];
    totalParticipants : Nat;
  };

  public type CategoryCount = {
    category : AthleteCategory;
    count : Nat;
  };

  // Generate or retrieve public share link (Admin only)
  public shared ({ caller }) func generatePublicShareLink() : async Text {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can generate public share links");
    };

    // Check if admin already has a share link
    switch (shareLinks.get(caller)) {
      case (?existingLink) {
        // Return existing token
        return existingLink.token;
      };
      case (null) {
        // Generate new token
        let token = await generateShareToken();
        let shareLink : ShareLink = {
          token;
          adminPrincipal = caller;
          createdAt = Time.now();
        };

        shareLinks.add(caller, shareLink);
        tokenToAdmin.add(token, caller);

        return token;
      };
    };
  };

  // Validate share token (internal helper)
  func isValidShareToken(token : ShareToken) : Bool {
    switch (tokenToAdmin.get(token)) {
      case (?adminPrincipal) {
        // Additional validation: check if the share link still exists
        switch (shareLinks.get(adminPrincipal)) {
          case (?link) { link.token == token };
          case (null) { false };
        };
      };
      case (null) { false };
    };
  };

  // Public dashboard data accessible via share token (NO authentication required)
  public query func getPublicDashboardData(shareToken : ShareToken) : async PublicDashboardData {
    // Validate the share token
    if (not isValidShareToken(shareToken)) {
      Runtime.trap("Unauthorized: Invalid or expired share link. Please request a new link from the administrator");
    };

    // Return read-only registration data
    let registrationsList = registrations.values().toArray();

    // Group by school
    let schoolsMap = Map.empty<Text, Map.Map<AthleteCategory, Nat>>();

    for (r in registrationsList.vals()) {
      let school = r.school;

      // Initialize school map if not exists
      let schoolMap = switch (schoolsMap.get(school)) {
        case (null) {
          let newMap = Map.empty<AthleteCategory, Nat>();
          schoolsMap.add(school, newMap);
          newMap;
        };
        case (?map) { map };
      };

      // Update category count for this school
      let currentCount = switch (schoolMap.get(r.category)) {
        case (null) { 0 };
        case (?count) { count };
      };
      let newCount = currentCount + 1;
      schoolMap.add(r.category, newCount);
    };

    // Build school summaries
    let schoolSummaries = schoolsMap.toArray().map(
      func((school, categoriesMap)) {
        let categories = categoriesMap.toArray().map(
          func((category, count)) { { category; count } }
        );

        let totalParticipants = categories.foldLeft(
          0,
          func(sum, catCount) { sum + catCount.count },
        );

        { school; categories; totalParticipants };
      }
    );

    // Prepare final data
    {
      registrations = registrationsList;
      schoolSummaries;
    };
  };

  // School APIs
  public shared ({ caller }) func createSchool(name : Text) : async SchoolId {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can create schools");
    };

    let profile = switch (userProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized: User profile must be created before creating a school");
      };
      case (?p) {
        switch (p.role) {
          case (#teacher) { p };
          case (#admin) {
            Runtime.trap("Unauthorized: Admins cannot create schools for teachers");
          };
          case (#student(_)) {
            Runtime.trap("Unauthorized: Students cannot create schools");
          };
        };
      };
    };

    let id = nextSchoolId;
    nextSchoolId += 1;
    schools.add(id, { id; name; owner = caller });
    id;
  };

  public query ({ caller }) func getAllSchools() : async [SchoolView] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all schools");
    };

    schools.values().toArray().map(
      func(school) {
        let schoolDocuments = documents.values().toArray().filter(
          func(doc) { doc.schoolId == school.id }
        );

        let documentMetadata = schoolDocuments.map(
          func(doc) {
            {
              id = doc.id;
              schoolId = doc.schoolId;
              documentType = doc.documentType;
              name = doc.name;
              uploadDate = doc.uploadDate;
              uploader = doc.uploader;
              isTemplate = false;
            };
          }
        );

        { id = school.id; name = school.name; documents = documentMetadata };
      }
    );
  };

  // Document APIs
  public query ({ caller }) func getSchoolDocuments(schoolId : SchoolId) : async [DocumentMetadata] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view documents");
    };

    // Get school name for authorization check
    let schoolName = switch (getSchoolNameById(schoolId)) {
      case (null) { Runtime.trap("School not found") };
      case (?name) { name };
    };

    // Check authorization based on profile
    if (not canAccessSchool(caller, schoolName)) {
      Runtime.trap("Unauthorized: Teachers can only view documents from their own school");
    };

    documents.values().toArray().filter(
      func(doc) { doc.schoolId == schoolId }
    ).map(
      func(doc) {
        {
          id = doc.id;
          schoolId = doc.schoolId;
          documentType = doc.documentType;
          name = doc.name;
          uploadDate = doc.uploadDate;
          uploader = doc.uploader;
          isTemplate = false;
        };
      }
    );
  };

  public shared ({ caller }) func uploadDocument(schoolId : SchoolId, documentType : CustomDocumentType, name : Text, blob : Storage.ExternalBlob) : async DocumentId {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can upload documents");
    };

    // Get school name for authorization check
    let schoolName = switch (getSchoolNameById(schoolId)) {
      case (null) { Runtime.trap("School not found") };
      case (?name) { name };
    };

    // Check authorization based on profile
    if (not canAccessSchool(caller, schoolName)) {
      Runtime.trap("Unauthorized: Teachers can only upload documents to their own school");
    };

    let id = nextDocumentId;
    nextDocumentId += 1;

    let document : Document = {
      id;
      schoolId;
      documentType;
      name;
      uploadDate = Time.now();
      uploader = caller;
      blob;
    };

    documents.add(id, document);
    id;
  };

  public query ({ caller }) func getMySchoolDocuments() : async [DocumentMetadata] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view documents");
    };

    // Get caller's school name from profile
    let callerSchoolName = switch (userProfiles.get(caller)) {
      case (null) { Runtime.trap("User profile not found") };
      case (?profile) {
        switch (profile.role) {
          case (#teacher) { profile.schoolName };
          case (_) { Runtime.trap("Only teachers can view their school documents") };
        };
      };
    };

    // Find schools matching the caller's school name
    let mySchoolIds = schools.values().toArray().filter(
      func(school) { school.name == callerSchoolName }
    ).map(func(school) { school.id });

    documents.values().toArray().filter(
      func(doc) {
        mySchoolIds.any(func(id) { id == doc.schoolId });
      }
    ).map(
      func(doc) {
        {
          id = doc.id;
          schoolId = doc.schoolId;
          documentType = doc.documentType;
          name = doc.name;
          uploadDate = doc.uploadDate;
          uploader = doc.uploader;
          isTemplate = false;
        };
      }
    );
  };

  public query ({ caller }) func downloadDocument(request : DownloadRequest) : async DownloadResponse {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can download documents");
    };

    switch (documents.get(request.documentId)) {
      case (null) {
        Runtime.trap("Document not found");
      };
      case (?document) {
        // Get school name for authorization check
        let schoolName = switch (getSchoolNameById(document.schoolId)) {
          case (null) { Runtime.trap("School not found for document") };
          case (?name) { name };
        };

        // Check authorization based on profile
        if (not canAccessSchool(caller, schoolName)) {
          Runtime.trap("Unauthorized: Teachers can only download documents from their own school");
        };

        {
          blob = document.blob;
          fileName = document.name;
          contentType = getContentType(document.name);
        };
      };
    };
  };

  func getContentType(fileName : Text) : Text {
    if (fileName.endsWith(#text(".pdf"))) { "application/pdf" } else if (fileName.endsWith(#text(".jpg")) or fileName.endsWith(#text(".jpeg"))) {
      "image/jpeg";
    } else if (fileName.endsWith(#text(".png"))) { "image/png" } else if (fileName.endsWith(#text(".docx"))) { "application/vnd.openxmlformats-officedocument.wordprocessingml.document" } else if (fileName.endsWith(#text(".doc"))) { "application/msword" } else {
      "application/octet-stream";
    };
  };

  // Race Management (Merentas Desa)
  func getCategoryIndex(category : RaceCategory) : Nat {
    switch (category) {
      case (#ldLelakiSenior) { 0 };
      case (#ldLelakiJunior) { 1 };
      case (#ldPerempuanSenior) { 2 };
      case (#ldPerempuanJunior) { 3 };
      case (#bl1LelakiTerbuka) { 4 };
      case (#bl1PerempuanTerbuka) { 5 };
      case (#bl2_3LelakiJunior) { 6 };
      case (#bl2_3LelakiSenior) { 7 };
      case (#bl2_3PerempuanSenior) { 8 };
      case (#bl2_3PerempuanJunior) { 9 };
      case (#bdLelakiJunior) { 10 };
      case (#bdPerempuanJunior) { 11 };
      case (#bdLelakiSenior) { 12 };
      case (#bdPerempuanSenior) { 13 };
    };
  };

  // Add Athlete for Merentas Desa
  public shared ({ caller }) func addRaceAthlete(input : RaceInput) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can add race athletes");
    };

    let newAthlete : Athlete = {
      id = nextAthleteId;
      name = input.name;
      school = input.school;
      bibNumber = "";
      idNumber = "";
      runningTime = ?input.runningTime;
      raceCategory = ?input.category;
      athleteCategory = null;
    };

    athletes.add(nextAthleteId, newAthlete);
    nextAthleteId += 1;
    newAthlete.id;
  };

  // Add Special Needs Athlete
  public shared ({ caller }) func addSpecialNeedsAthlete(input : SpecialNeedsAthleteInput) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can add special needs athletes");
    };

    // Admin can add for any school, teachers only for their own
    if (not canAccessSchool(caller, input.school)) {
      Runtime.trap("Unauthorized: Teachers can only add athletes to their own school");
    };

    let newAthlete : Athlete = {
      id = nextAthleteId;
      name = input.name;
      school = input.school;
      bibNumber = input.bibNumber;
      idNumber = input.idNumber;
      runningTime = null;
      raceCategory = null;
      athleteCategory = ?input.category;
    };

    athletes.add(nextAthleteId, newAthlete);
    nextAthleteId += 1;
    newAthlete.id;
  };

  // Get all athletes (private information - restricted access)
  public query ({ caller }) func getAllAthletes() : async [Athlete] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all athlete data");
    };
    athletes.values().toArray();
  };

  // Get athletes by school (owners only)
  public query ({ caller }) func getAthletesBySchool(school : Text) : async [Athlete] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view athletes");
    };

    // Admin can view all schools, teachers only their own
    if (not canAccessSchool(caller, school)) {
      Runtime.trap("Unauthorized: Teachers can only view athletes from their own school");
    };

    athletes.values().toArray().filter(
      func(athlete) { athlete.school == school }
    );
  };

  // Get athletes by category (both types) - FIXED: Now respects school ownership
  public query ({ caller }) func getAthletesByCategory(category : AltCategoryType) : async [Athlete] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view athletes by category");
    };

    // Get caller's school name if they are a teacher (admins can see all)
    let callerSchoolName : ?Text = if (AccessControl.isAdmin(accessControlState, caller)) {
      null; // Admin can see all schools
    } else {
      switch (userProfiles.get(caller)) {
        case (null) { Runtime.trap("User profile not found") };
        case (?profile) {
          switch (profile.role) {
            case (#teacher) { ?profile.schoolName };
            case (_) { Runtime.trap("Only teachers and admins can view athletes by category") };
          };
        };
      };
    };

    let iter = athletes.values();
    let filteredByCategory = switch (category) {
      case (#raceCategory(rCat)) {
        iter.filter(
          func(athlete) {
            switch (athlete.raceCategory) {
              case (?cat) { cat == rCat };
              case (null) { false };
            };
          }
        );
      };
      case (#athleteCategory(aCat)) {
        iter.filter(
          func(athlete) {
            switch (athlete.athleteCategory) {
              case (?cat) { cat == aCat };
              case (null) { false };
            };
          }
        );
      };
    };

    // Apply school filter for teachers
    let finalFiltered = switch (callerSchoolName) {
      case (null) { filteredByCategory }; // Admin sees all
      case (?schoolName) {
        filteredByCategory.filter(func(athlete) { athlete.school == schoolName });
      };
    };

    finalFiltered.toArray();
  };

  // Get statistics (private, admin only)
  public query ({ caller }) func getAthleteStatistics() : async AthleteStats {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view athlete statistics");
    };

    let allAthletes = athletes.values().toArray();

    let totalRaces = allAthletes.filter(
      func(a) { a.raceCategory != null }
    ).size();

    let totalSpecialNeeds = allAthletes.filter(
      func(a) { a.athleteCategory != null }
    ).size();

    let stats : AthleteStats = {
      totalAthletes = allAthletes.size();
      totalRaces;
      totalSpecialNeeds;
    };

    stats;
  };

  // Shared type for category input
  public type AltCategoryType = {
    #raceCategory : RaceCategory;
    #athleteCategory : AthleteCategory;
  };

  public type AthleteStats = {
    totalAthletes : Nat;
    totalRaces : Nat;
    totalSpecialNeeds : Nat;
  };

  // Borang M01 APIs
  public query ({ caller }) func getM01Form(schoolId : SchoolId) : async ?UpdatedM01FormData {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only authenticated users can view forms");
    };

    // Get school name for authorization check
    let schoolName = switch (getSchoolNameById(schoolId)) {
      case (null) { Runtime.trap("School not found") };
      case (?name) { name };
    };

    // Check authorization based on profile
    if (not canAccessSchool(caller, schoolName)) {
      Runtime.trap("Unauthorized: Teachers can only view forms from their own school");
    };

    m01Forms.get(schoolId);
  };

  public shared ({ caller }) func saveM01Form(schoolId : SchoolId, formData : UpdatedM01FormData) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can save forms");
    };

    // Get school name for authorization check
    let schoolName = switch (getSchoolNameById(schoolId)) {
      case (null) { Runtime.trap("School not found") };
      case (?name) { name };
    };

    // Check authorization based on profile
    if (not canAccessSchool(caller, schoolName)) {
      Runtime.trap("Unauthorized: Teachers can only save forms for their own school");
    };

    assert not formData.participants.isEmpty();
    for (participant in formData.participants.values()) {
      assert participant.name != "";
      assert participant.idNumber != "";
      assert participant.gender != "";
      assert participant.disabilityType != "";
      assert participant.activity != "";
    };
    assert formData.representative.name != "";
    assert formData.representative.idNumber != "";
    assert formData.representative.participantRelationship != "";
    assert formData.representative.contactNumber != "";
    assert formData.formDate != "";

    m01Forms.add(schoolId, formData);
  };

  public query ({ caller }) func getAllM01Forms() : async [(SchoolId, UpdatedM01FormData)] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all forms");
    };

    m01Forms.toArray();
  };

  // Borang AR01 APIs
  public shared ({ caller }) func saveAr01Form(schoolId : SchoolId, formData : AR01FormData) : async () {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can save AR01 forms");
    };

    // Get school name for authorization check
    let schoolName = switch (getSchoolNameById(schoolId)) {
      case (null) { Runtime.trap("School not found") };
      case (?name) { name };
    };

    // Check authorization based on profile
    if (not canAccessSchool(caller, schoolName)) {
      Runtime.trap("Unauthorized: Teachers can only save forms for their own school");
    };

    ar01Forms.add(schoolId, formData); // Persist AR01 form data
  };

  public query ({ caller }) func getAr01Form(schoolId : SchoolId) : async ?AR01FormData {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view AR01 forms");
    };

    // Get school name for authorization check
    let schoolName = switch (getSchoolNameById(schoolId)) {
      case (null) { Runtime.trap("School not found") };
      case (?name) { name };
    };

    // Check authorization based on profile
    if (not canAccessSchool(caller, schoolName)) {
      Runtime.trap("Unauthorized: Teachers can only view forms from their own school");
    };

    ar01Forms.get(schoolId);
  };

  public query ({ caller }) func getAllAr01Forms() : async [(SchoolId, AR01FormData)] {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Runtime.trap("Unauthorized: Only admins can view all AR01 forms");
    };

    ar01Forms.toArray();
  };

  // Participant Registration API
  public shared ({ caller }) func registerParticipant(input : RegistrationInput) : async Text {
    // AUTHORIZATION CHECK FIRST - before any business logic
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can register participants");
    };

    // Verify ownership BEFORE checking registration limits
    // Admin can register for any school, teachers only for their own
    if (not canAccessSchool(caller, input.school)) {
      Runtime.trap("Unauthorized: Teachers can only register participants for their own school");
    };

    // NOW check business rules (registration limit)
    let count = registrations.values().toArray().filter(
      func(r) { r.school == input.school and r.category == input.category }
    ).size();

    if (count >= 5) {
      Runtime.trap("Pendaftaran dibatalkan: Setiap kategori dihadkan kepada maksima 5 peserta sahaja. Sila semak kategori dan mencuba lagi");
    };

    // Check unique bib number per school-category combo
    let bibDuplicate = registrations.values().toArray().any(
      func(r) { r.school == input.school and r.category == input.category and r.bibNumber == input.bibNumber }
    );
    if (bibDuplicate) {
      Runtime.trap("BIB Number sudah digunakan dalam kategori sekolah ini. Sila gunakan nombor lain");
    };

    // Check all digits for bib number
    do {
      // Use labeled block for early return workaround
      for (d in input.bibNumber.chars()) {
        if (d < '0' or d > '9') {
          Runtime.trap("BIB Number hanya boleh mengandungi nombor sahaja. Sila gunakan digit sahaja");
        };
      };
    };

    // Check unique ID number per school-category combo
    let idDuplicate = registrations.values().toArray().any(
      func(r) { r.school == input.school and r.category == input.category and r.idNumber == input.idNumber }
    );
    if (idDuplicate) {
      Runtime.trap("Nombor Kad Pengenalan sudah digunakan untuk kategori sekolah ini. Pilih kategori lain jika ingin mendaftar semula atlet ini dengan nombor yang sama");
    };

    let registration : Registration = {
      idNumber = input.idNumber;
      bibNumber = input.bibNumber;
      name = input.name;
      school = input.school;
      category = input.category;
      registrationTime = Time.now();
    };

    // Use composite key (school, category, idNumber) for storage
    let key : RegistrationKey = {
      school = input.school;
      category = input.category;
      idNumber = input.idNumber;
    };
    let keyText = RegistrationKey.toText(key);

    registrations.add(keyText, registration);

    "Pendaftaran berjaya!";
  };

  // Get All Registrations (Admin Only)
  public query ({ caller }) func getAllRegistrations() : async [Registration] {
    if (not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Only admins can view all registrations");
    };
    registrations.values().toArray();
  };

  // Get Registrations By School (Admin/Teacher only)
  public query ({ caller }) func getRegistrationsBySchool(school : Text) : async [Registration] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view registrations");
    };

    // Only allow access if admin or teacher for matching school
    if (not canAccessSchool(caller, school)) {
      Runtime.trap("Unauthorized: Only admins or teachers for this school can view registrations");
    };

    registrations.values().toArray().filter(func(r) { r.school == school });
  };

  // New function to get registration count for current users school/category
  public query ({ caller }) func getOwnSchoolCategoryRegistrationsCount(category : AthleteCategory) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can get category counts");
    };

    // Fetch user's profile for school
    let profile = switch (userProfiles.get(caller)) {
      case (null) {
        Runtime.trap("Unauthorized: Teachers can only get category count for their own school");
      };
      case (?p) {
        switch (p.role) {
          case (#teacher) { p };
          case (_) {
            Runtime.trap("Unauthorized: Only teachers can get category count for their own school");
          };
        };
      };
    };

    let count = registrations.values().toArray().filter(
      func(r) { r.school == profile.schoolName and r.category == category }
    ).size();

    return count;
  };

  // Get Registration Count By Category Within a School
  public query ({ caller }) func getSchoolCategoryRegistrationsCount(school : Text, category : AthleteCategory) : async Nat {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can get category counts");
    };

    // Only allow access if admin or teacher for matching school
    if (not canAccessSchool(caller, school)) {
      Runtime.trap("Unauthorized: Only admins or teachers for this school can get category counts");
    };

    let count = registrations.values().toArray().filter(
      func(r) { r.school == school and r.category == category }
    ).size();

    return count;
  };

  // New query to get current author's registrations with database context
  public query ({ caller }) func getCurrentAuthorRegistrations() : async [Registration] {
    if (not AccessControl.hasPermission(accessControlState, caller, #user)) {
      Runtime.trap("Unauthorized: Only authenticated users can view current author registrations");
    };

    switch (userProfiles.get(caller)) {
      case (?profile) {
        switch (profile.role) {
          case (#teacher) {
            // Use canAccessSchool to validate the teacher's school name
            if (not canAccessSchool(caller, profile.schoolName)) {
              Runtime.trap("Unauthorized: Teachers can only view registrations for their own school");
            };

            // Filter by school name for teachers
            registrations.values().toArray().filter(
              func(r) { r.school == profile.schoolName }
            );
          };
          case (_) {
            Runtime.trap("Unauthorized: Only teachers can view their own registrations");
          };
        };
      };
      case (null) {
        Runtime.trap("No profile found: Teachers can only view registrations for their own school");
      };
    };
  };
};

