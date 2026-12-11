import Feedback from "../models/feedbackModel.js";
import { User } from "../models/driver/userModel.js";
import { getUserCompanyId } from "../utils/companyFilter.js";

// Create Feedback (User Side)
export const createFeedback = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    const userId = req.user._id; // comes from auth middleware (JWT/session)

    if (!comment) {
      return res.status(400).json({success:false, message: "Comment is required" });
    }

    const feedback = new Feedback({
      driver: userId,
      rating,
      comment,
    });

    await feedback.save();
    res.status(201).json({success:true, message: "Feedback submitted", data: feedback });
  } catch (error) {
    res.status(500).json({success:false, message: "Error submitting feedback", error: error.message });
  }
};

// List All Feedback (Admin Side)
export const listFeedback = async (req, res) => {
  try {
    // Admins only see feedback from people in their own company; superadmin sees all
    let query = {};
    if (req.user?.role !== 'superadmin') {
      const companyId = getUserCompanyId(req.user);
      if (!companyId) {
        return res.status(200).json({ success: true, data: [] });
      }
      const companyUsers = await User.find({ company: companyId }).select('_id').lean();
      query = { driver: { $in: companyUsers.map((u) => u._id) } };
    }
    const feedbacks = await Feedback.find(query).populate("driver", "name");
    res.status(200).json({success:true,data:feedbacks});
  } catch (error) {
    res.status(500).json({success:false, message: "Error fetching feedbacks", error: error.message });
  }
};

// Delete Feedback (Admin Side)
export const deleteFeedback = async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user?.role !== 'superadmin') {
      const companyId = getUserCompanyId(req.user);
      const existing = companyId ? await Feedback.findById(id).select('driver').lean() : null;
      const sameCompany = existing && await User.exists({ _id: existing.driver, company: companyId });
      if (!sameCompany) {
        return res.status(404).json({success:false, message: "Feedback not found" });
      }
    }
    const feedback = await Feedback.findByIdAndDelete(id);

    if (!feedback) {
      return res.status(404).json({success:false, message: "Feedback not found" });
    }

    res.status(200).json({success:true, message: "Feedback deleted successfully" });
  } catch (error) {
    res.status(500).json({success:false, message: "Error deleting feedback", error: error.message });
  }
};
