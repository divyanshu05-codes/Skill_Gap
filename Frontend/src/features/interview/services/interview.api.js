import axios from "axios";

const api = axios.create({
    baseURL: `${import.meta.env.VITE_API_URL}/api`,
    withCredentials: true
});

/**
 * Generate interview report.
 */
export const generateInterviewReport = async ({
    jobDescription,
    selfDescription,
    resumeFile
}) => {
    const formData = new FormData();

    formData.append("jobDescription", jobDescription || "");
    formData.append("selfDescription", selfDescription || "");

    // Only append the file if the user selected one.
    if (resumeFile) {
        formData.append("resumeFile", resumeFile);
    }

    const response = await api.post(
        "/interview",
        formData
    );

    return response.data;
};

/**
 * Get one interview report by ID.
 */
export const getInterviewReportById = async (interviewId) => {
    if (!interviewId) {
        throw new Error("Interview ID is required");
    }

    const response = await api.get(
        `/interview/report/${interviewId}`
    );

    return response.data;
};

/**
 * Get all interview reports for logged-in user.
 */
export const getAllInterviewReports = async () => {
    const response = await api.get("/interview");

    return response.data;
};

/**
 * Generate resume PDF.
 */
export const generateResumePdf = async ({
    interviewReportId
}) => {
    if (!interviewReportId) {
        throw new Error("Interview report ID is required");
    }

    const response = await api.post(
        `/interview/resume/pdf/${interviewReportId}`,
        null,
        {
            responseType: "blob"
        }
    );

    return response.data;
};