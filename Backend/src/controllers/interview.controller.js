const pdfParse = require("pdf-parse");

const {
    generateInterviewReport,
    generateResumePdf
} = require("../services/ai.service");

const interviewReportModel =
    require("../models/interviewReport.model");

/**
 * Generate interview report.
 *
 * Requires:
 * - authenticated user
 * - jobDescription
 * - either PDF resume OR selfDescription
 */
async function generateInterViewReportController(req, res) {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized."
            });
        }

        const jobDescription =
            req.body.jobDescription?.trim();

        const selfDescription =
            req.body.selfDescription?.trim() || "";

        if (!jobDescription) {
            return res.status(400).json({
                success: false,
                message: "Job description is required."
            });
        }

        if (!req.file && !selfDescription) {
            return res.status(400).json({
                success: false,
                message:
                    "Please upload a PDF resume or provide a self description."
            });
        }

        let resumeText = "";

        if (req.file) {
            try {
                const resumeContent =
                    await pdfParse(req.file.buffer);

                resumeText =
                    resumeContent?.text?.trim() || "";
            } catch (error) {
                console.error(
                    "Resume PDF parsing error:",
                    error
                );

                return res.status(400).json({
                    success: false,
                    message:
                        "Unable to read the uploaded PDF resume."
                });
            }

            if (!resumeText) {
                return res.status(400).json({
                    success: false,
                    message:
                        "The uploaded PDF does not contain readable text."
                });
            }
        }

        const interviewReportByAi =
            await generateInterviewReport({
                resume: resumeText,
                selfDescription,
                jobDescription
            });

        if (
            !interviewReportByAi ||
            typeof interviewReportByAi !== "object"
        ) {
            throw new Error(
                "AI service returned an invalid interview report."
            );
        }

        const interviewReport =
            await interviewReportModel.create({
                user: req.user.id,
                resume: resumeText,
                selfDescription,
                jobDescription,
                ...interviewReportByAi
            });

        return res.status(201).json({
            success: true,
            message:
                "Interview report generated successfully.",
            interviewReport
        });
    } catch (error) {
        console.error(
            "Generate interview report error:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                error.message ||
                "Unable to generate interview report."
        });
    }
}

/**
 * Get one interview report owned by current user.
 */
async function getInterviewReportByIdController(req, res) {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized."
            });
        }

        const { interviewId } = req.params;

        const interviewReport =
            await interviewReportModel.findOne({
                _id: interviewId,
                user: req.user.id
            });

        if (!interviewReport) {
            return res.status(404).json({
                success: false,
                message: "Interview report not found."
            });
        }

        return res.status(200).json({
            success: true,
            message:
                "Interview report fetched successfully.",
            interviewReport
        });
    } catch (error) {
        console.error(
            "Get interview report error:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                error.message ||
                "Unable to fetch interview report."
        });
    }
}

/**
 * Get all reports owned by current user.
 */
async function getAllInterviewReportsController(req, res) {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized."
            });
        }

        const interviewReports =
            await interviewReportModel
                .find({
                    user: req.user.id
                })
                .sort({
                    createdAt: -1
                })
                .select(
                    "-resume " +
                    "-selfDescription " +
                    "-jobDescription " +
                    "-__v " +
                    "-technicalQuestions " +
                    "-behavioralQuestions " +
                    "-skillGaps " +
                    "-preparationPlan"
                );

        return res.status(200).json({
            success: true,
            message:
                "Interview reports fetched successfully.",
            interviewReports
        });
    } catch (error) {
        console.error(
            "Get all interview reports error:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                error.message ||
                "Unable to fetch interview reports."
        });
    }
}

/**
 * Generate resume PDF for a report owned by current user.
 */
async function generateResumePdfController(req, res) {
    try {
        if (!req.user?.id) {
            return res.status(401).json({
                success: false,
                message: "Unauthorized."
            });
        }

        const { interviewReportId } = req.params;

        const interviewReport =
            await interviewReportModel.findOne({
                _id: interviewReportId,
                user: req.user.id
            });

        if (!interviewReport) {
            return res.status(404).json({
                success: false,
                message: "Interview report not found."
            });
        }

        const {
            resume,
            jobDescription,
            selfDescription
        } = interviewReport;

        const pdfBuffer = await generateResumePdf({
            resume,
            jobDescription,
            selfDescription
        });

        if (!pdfBuffer) {
            throw new Error(
                "Resume PDF service returned no data."
            );
        }

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition":
                `attachment; filename="resume_${interviewReportId}.pdf"`,
            "Content-Length": pdfBuffer.length
        });

        return res.send(pdfBuffer);
    } catch (error) {
        console.error(
            "Generate resume PDF error:",
            error
        );

        return res.status(500).json({
            success: false,
            message:
                error.message ||
                "Unable to generate resume PDF."
        });
    }
}

module.exports = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController
};