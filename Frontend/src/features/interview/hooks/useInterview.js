import { useCallback, useContext, useEffect } from "react";
import { useParams } from "react-router";

import {
    getAllInterviewReports,
    generateInterviewReport,
    getInterviewReportById,
    generateResumePdf
} from "../services/interview.api";

import { InterviewContext } from "../interview.context";

export const useInterview = () => {
    const context = useContext(InterviewContext);
    const { interviewId } = useParams();

    if (!context) {
        throw new Error(
            "useInterview must be used within an InterviewProvider"
        );
    }

    const {
        loading,
        setLoading,
        report,
        setReport,
        reports,
        setReports
    } = context;

    const generateReport = useCallback(
        async ({
            jobDescription,
            selfDescription,
            resumeFile
        }) => {
            setLoading(true);

            try {
                const response = await generateInterviewReport({
                    jobDescription,
                    selfDescription,
                    resumeFile
                });

                const interviewReport =
                    response?.interviewReport;

                if (!interviewReport?._id) {
                    throw new Error(
                        "Server response does not contain a valid interview report."
                    );
                }

                setReport(interviewReport);

                return interviewReport;
            } catch (error) {
                console.error(
                    "Generate report API error:",
                    error.response?.data || error
                );

                throw error;
            } finally {
                setLoading(false);
            }
        },
        [setLoading, setReport]
    );

    const getReportById = useCallback(
        async (id) => {
            if (!id) {
                return null;
            }

            setLoading(true);

            try {
                const response =
                    await getInterviewReportById(id);

                const interviewReport =
                    response?.interviewReport;

                if (!interviewReport) {
                    throw new Error(
                        "Interview report was not returned by the server."
                    );
                }

                setReport(interviewReport);

                return interviewReport;
            } catch (error) {
                console.error(
                    "Get report API error:",
                    error.response?.data || error
                );

                throw error;
            } finally {
                setLoading(false);
            }
        },
        [setLoading, setReport]
    );

    const getReports = useCallback(async () => {
        setLoading(true);

        try {
            const response = await getAllInterviewReports();

            const interviewReports =
                Array.isArray(response?.interviewReports)
                    ? response.interviewReports
                    : [];

            setReports(interviewReports);

            return interviewReports;
        } catch (error) {
            console.error(
                "Get reports API error:",
                error.response?.data || error
            );

            setReports([]);

            throw error;
        } finally {
            setLoading(false);
        }
    }, [setLoading, setReports]);

    const getResumePdf = useCallback(
        async (interviewReportId) => {
            if (!interviewReportId) {
                throw new Error(
                    "Interview report ID is required."
                );
            }

            setLoading(true);

            try {
                const response = await generateResumePdf({
                    interviewReportId
                });

                const url =
                    window.URL.createObjectURL(
                        new Blob(
                            [response],
                            {
                                type: "application/pdf"
                            }
                        )
                    );

                const link = document.createElement("a");

                link.href = url;

                link.setAttribute(
                    "download",
                    `resume_${interviewReportId}.pdf`
                );

                document.body.appendChild(link);

                link.click();

                link.remove();

                window.URL.revokeObjectURL(url);
            } catch (error) {
                console.error(
                    "Generate resume PDF error:",
                    error.response?.data || error
                );

                throw error;
            } finally {
                setLoading(false);
            }
        },
        [setLoading]
    );

    useEffect(() => {
        const loadInterviewData = async () => {
            try {
                if (interviewId) {
                    await getReportById(interviewId);
                } else {
                    await getReports();
                }
            } catch (error) {
                // Error already logged by the relevant function.
            }
        };

        loadInterviewData();
    }, [
        interviewId,
        getReportById,
        getReports
    ]);

    return {
        loading,
        report,
        reports,
        generateReport,
        getReportById,
        getReports,
        getResumePdf
    };
};