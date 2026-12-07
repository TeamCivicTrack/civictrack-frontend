// ======================================
// CIVICTRACK COMPLAINT SERVICE
// Demo storage using localStorage
// ======================================

const STORAGE_KEY = "civictrack_complaints";

// GET ALL COMPLAINTS

export const getComplaints = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);

    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error("Error reading complaints:", error);
    return [];
  }
};

// ADD NEW COMPLAINT

export const addComplaint = (complaint) => {
  const complaints = getComplaints();

  const newComplaint = {
    ...complaint,

    id: "CT" + Date.now(),

    status: "Pending",

    department: "Not Assigned",

    officer: "",

    adminRemarks: "",

    resolutionNotes: "",

    rejectionReason: "",

    resolutionPhoto: "",

    history: [
      {
        previousStatus: "New",
        newStatus: "Pending",
        date: new Date().toLocaleString(),
        remarks: "Complaint submitted successfully",
        officer: "System"
      }
    ],

    createdAt: new Date().toISOString()
  };

  complaints.push(newComplaint);

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(complaints)
  );

  return newComplaint;
};

// UPDATE EXISTING COMPLAINT

export const updateComplaint = (id, updates) => {
  const complaints = getComplaints();

  let updatedComplaint = null;

  const updatedComplaints = complaints.map((complaint) => {

    if (String(complaint.id) !== String(id)) {
      return complaint;
    }

    const updated = {
      ...complaint,
      ...updates
    };

    // Record status changes in history.

    if (
      updates.status &&
      complaint.status !== updates.status
    ) {
      updated.history = [
        ...(complaint.history || []),

        {
          previousStatus: complaint.status,
          newStatus: updates.status,
          date: new Date().toLocaleString(),
          remarks:
            updates.adminRemarks ||
            "Complaint status updated",
          officer:
            updates.officer ||
            "Administrator"
        }
      ];
    }

    updatedComplaint = updated;

    return updated;
  });

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedComplaints)
  );

  return updatedComplaint;
};

// DELETE COMPLAINT

export const deleteComplaint = (id) => {
  const complaints = getComplaints();

  const updatedComplaints = complaints.filter(
    (complaint) =>
      String(complaint.id) !== String(id)
  );

  localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(updatedComplaints)
  );

  return updatedComplaints;
};