
import Incident from "../models/Incident.js";
import Counter from "../models/Counter.js";
import User from "../models/User.js";

export const createIncident = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title?.trim() || !description?.trim() || !category) {
      return res.status(400).json({
        message: "Title, description and category are required"
      });
    }

    if (!["Hardware", "Software", "Network", "Access", "Other"].includes(category)) {
      return res.status(400).json({ message: "Invalid category" });
    }

    if (priority && !["Low", "Medium", "High", "Critical"].includes(priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }

    const counter = await Counter.findOneAndUpdate(
      { name: "ticketId" },
      { $inc: { seq: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    const incident = await Incident.create({
      ticketId: `DSK-${counter.seq}`,
      title,
      description,
      category,
      priority: priority || "Medium",
      requester: req.user._id
    });

    res.status(201).json({
      message: "Incident created successfully",
      incident
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create incident" });
  }
};

// Get incidents visible to the logged-in user
export const getIncidents = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "requester") {
      filter.requester = req.user._id;
    } else if (req.user.role === "agent") {
      filter.assignedTo = req.user._id;
    }

    const incidents = await Incident.find(filter)
      .populate("requester", "name email")
      .populate("assignedTo", "name email")
      .sort({ createdAt: -1 });

    res.json({ count: incidents.length, incidents });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch incidents" });
  }
};

// Get one incident
export const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate("requester", "name email")
      .populate("assignedTo", "name email");

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    const isAdmin = req.user.role === "admin";
    const isRequester = incident.requester._id.toString() === req.user._id.toString();
    const isAssignedAgent =
      incident.assignedTo &&
      incident.assignedTo._id.toString() === req.user._id.toString();

    if (!isAdmin && !isRequester && !isAssignedAgent) {
      return res.status(403).json({ message: "Access denied" });
    }

    res.json({ incident });
  } catch (error) {
    res.status(400).json({ message: "Invalid incident ID" });
  }
};

// Update status or priority
export const updateIncident = async (req, res) => {
  try {
    const { status, priority } = req.body;

    if (status && !["Open", "In Progress", "Resolved", "Closed"].includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    if (priority && !["Low", "Medium", "High", "Critical"].includes(priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }

    if (!status && !priority) {
      return res.status(400).json({ message: "Provide status or priority to update" });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    const isAdmin = req.user.role === "admin";
    const isAssignedAgent =
      incident.assignedTo?.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignedAgent) {
      return res.status(403).json({ message: "You cannot update this incident" });
    }

    if (status) incident.status = status;
    if (priority) incident.priority = priority;

    await incident.save();

    res.json({ message: "Incident updated successfully", incident });
  } catch (error) {
    res.status(400).json({ message: "Failed to update incident" });
  }
};

// Assign an incident to an agent (admin only)
export const assignIncident = async (req, res) => {
  try {
    const { agentId } = req.body;

    if (!agentId) {
      return res.status(400).json({ message: "Agent ID is required" });
    }

    const agent = await User.findOne({ _id: agentId, role: "agent" });

    if (!agent) {
      return res.status(404).json({ message: "Valid support agent not found" });
    }

    const incident = await Incident.findByIdAndUpdate(
      req.params.id,
      { assignedTo: agent._id },
      { new: true, runValidators: true }
    );

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    res.json({ message: "Incident assigned successfully", incident });
  } catch (error) {
    res.status(400).json({ message: "Failed to assign incident" });
  }
};
