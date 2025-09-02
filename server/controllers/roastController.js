const Roast = require("../models/Roast");

// Start a new roast battle
exports.createRoast = async (req, res) => {
  const { player1, player2, roast1, roast2 } = req.body;

  try {
    const newRoast = await Roast.create({
      player1: { id: player1, roast: roast1 },
      player2: { id: player2, roast: roast2 },
    });

    res.status(201).json({ success: true, roast: newRoast });
  } catch (error) {
    res.status(500).json({ success: false, msg: error.message });
  }
};

// Get all roasts
exports.getRoasts = async (req, res) => {
  try {
    const roasts = await Roast.find()
      .populate("player1.id", "name avatar")
      .populate("player2.id", "name avatar")
      .populate("winner", "name avatar");

    res.status(200).json({ success: true, roasts });
  } catch (error) {
    res.status(500).json({ success: false, msg: error.message });
  }
};

// Set the winner manually
exports.setWinner = async (req, res) => {
  const { roastId, winnerId } = req.body;

  try {
    const updated = await Roast.findByIdAndUpdate(
      roastId,
      { winner: winnerId },
      { new: true }
    );

    res.status(200).json({ success: true, updated });
  } catch (err) {
    res.status(500).json({ success: false, msg: err.message });
  }
};
