const express = require('express');
const router = express.Router();
const {
  getGoals,
  createGoal,
  updateGoal,
  deleteGoal,
  addContribution,
} = require('../controllers/goalController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.route('/')
  .get(getGoals)
  .post(createGoal);

router.route('/:id')
  .put(updateGoal)
  .delete(deleteGoal);

router.post('/:id/contribute', addContribution);

module.exports = router;
