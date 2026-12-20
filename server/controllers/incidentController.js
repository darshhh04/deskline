
import Incident from "../models/Incident.js";
import Counter from "../models/Counter.js";
import User from "../models/User.js";

export const createIncident = async (req, res) => {
  try {
    const { title, description, category, priority } = req.body;

    if (!title?.trim() || !description?.trim() || !category) {
      return res.status(400).json({
        message: "Title, description and category are required",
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
      { new: true, upsert: true, setDefaultsOnInsert: true },
    );

    const incident = await Incident.create({
      ticketId: `DSK-${counter.seq}`,
      title,
      description,
      category,
      priority: priority || "Medium",
      requester: req.user._id,
      slaDueAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      activity: [
        {
          action: "Incident created",
          performedBy: req.user._id,
        },
      ],
    });

    res.status(201).json({
      message: "Incident created successfully",
      incident,
    });
  } catch (error) {
    console.error("Create incident error:", error.message);
    res.status(500).json({ message: "Failed to create incident" });
  }
};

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
    console.error("Get incidents error:", error.message);
    res.status(500).json({ message: "Failed to fetch incidents" });
  }
};

export const getIncidentById = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate("requester", "name email")
      .populate("assignedTo", "name email");

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    const isAdmin = req.user.role === "admin";

    const isRequester =
      incident.requester._id.toString() === req.user._id.toString();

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

export const updateIncident = async (req, res) => {
  try {
    const { status, priority } = req.body;

    if (
      status &&
      !["Open", "In Progress", "Resolved", "Closed"].includes(status)
    ) {
      return res.status(400).json({ message: "Invalid status" });
    }

    if (priority && !["Low", "Medium", "High", "Critical"].includes(priority)) {
      return res.status(400).json({ message: "Invalid priority" });
    }

    if (!status && !priority) {
      return res.status(400).json({
        message: "Provide status or priority to update",
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({ message: "Incident not found" });
    }

    const isAdmin = req.user.role === "admin";

    const isAssignedAgent =
      incident.assignedTo?.toString() === req.user._id.toString();

    if (!isAdmin && !isAssignedAgent) {
      return res.status(403).json({
        message: "You cannot update this incident",
      });
    }

    if (status && status !== incident.status) {
      incident.activity.push({
        action: `Status changed from ${incident.status} to ${status}`,
        performedBy: req.user._id,
      });

      incident.status = status;
    }

    if (priority && priority !== incident.priority) {
      incident.activity.push({
        action: `Priority changed from ${incident.priority} to ${priority}`,
        performedBy: req.user._id,
      });

      incident.priority = priority;
    }

    await incident.save();

    res.json({
      message: "Incident updated successfully",
      incident,
    });
  } catch (error) {
    console.error("Update incident error:", error.message);
    res.status(400).json({ message: "Failed to update incident" });
  }
};

export const assignIncident = async (req, res) => {
  try {
    const { agentId } = req.body;

    if (!agentId) {
      return res.status(400).json({
        message: "Agent ID is required",
      });
    }

    const agent = await User.findOne({
      _id: agentId,
      role: "agent",
    });

    if (!agent) {
      return res.status(404).json({
        message: "Valid support agent not found",
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found",
      });
    }

    incident.activity.push({
      action: `Incident assigned to ${agent.name}`,
      performedBy: req.user._id,
    });

    incident.assignedTo = agent._id;

    await incident.save();

    res.json({
      message: "Incident assigned successfully",
      incident,
    });

  } catch (error) {
    console.error("Assign incident error:", error.message);
    res.status(400).json({
      message: "Failed to assign incident",
    });
  }
};

export const addComment = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty",
      });
    }

    const incident = await Incident.findById(req.params.id);

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found",
      });
    }

    const isAdmin = req.user.role === "admin";

    const isRequester =
      incident.requester.toString() === req.user._id.toString();

    const isAssignedAgent =
      incident.assignedTo?.toString() === req.user._id.toString();

    if (!isAdmin && !isRequester && !isAssignedAgent) {
      return res.status(403).json({
        message: "You cannot comment on this incident",
      });
    }

    incident.comments.push({
      message: message.trim(),
      author: req.user._id,
    });

    incident.activity.push({
      action: "Comment added",
      performedBy: req.user._id,
    });

    await incident.save();

    res.status(201).json({
      message: "Comment added successfully",
      incident,
    });
  } catch (error) {
    console.error("Add comment error:", error.message);
    res.status(500).json({
      message: "Failed to add comment",
    });
  }
};

export const getIncidentActivity = async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id).populate(
      "activity.performedBy",
      "name role",
    );

    if (!incident) {
      return res.status(404).json({
        message: "Incident not found",
      });
    }

    const isAdmin = req.user.role === "admin";

    const isRequester =
      incident.requester.toString() === req.user._id.toString();

    const isAssignedAgent =
      incident.assignedTo?.toString() === req.user._id.toString();

    if (!isAdmin && !isRequester && !isAssignedAgent) {
      return res.status(403).json({
        message: "Access denied",
      });
    }

    res.json({
      activity: incident.activity,
    });
  } catch (error) {
    console.error("Get activity error:", error.message);
    res.status(400).json({
      message: "Could not fetch activity",
    });
  }
};

// GET SLA STATUS
export const getSLAStatus = async (req, res) => {
  try {
    let filter = {
      status: { $nin: ["Resolved", "Closed"] },
    };

    if (req.user.role === "requester") {
      filter.requester = req.user._id;
    } else if (req.user.role === "agent") {
      filter.assignedTo = req.user._id;
    }

    const incidents = await Incident.find(filter);

    const result = incidents.map((incident) => ({
      ticketId: incident.ticketId,
      title: incident.title,
      slaDueAt: incident.slaDueAt,
      overdue: new Date() > incident.slaDueAt,
    }));

    res.json({ incidents: result });
  } catch (error) {
    console.error("Get SLA error:", error.message);
    res.status(500).json({
      message: "Could not fetch SLA information",
    });
  }
};
