import unittest
from services.api.status import status

class FoundationTest(unittest.TestCase):
    def test_no_operational_capabilities_claimed(self):
        self.assertFalse(status()["simulation_available"])
        self.assertFalse(status()["authority_alerts_available"])
