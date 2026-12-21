import json
import os
import tempfile
import unittest
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch
import phi


class Billing(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        env = patch.dict(os.environ, PHI_DB=tmp.name+"/db", PHI_QUOTA="1",
                         OPENMETER_URL="https://test.invalid", OPENMETER_TOKEN="dummy")
        env.start()
        self.addCleanup(env.stop)

    def test_atomic(self):
        def attempt(i):
            try:
                return phi.reserve("a", str(i), "m")
            except PermissionError:
                return False
        with ThreadPoolExecutor(8) as pool:
            self.assertEqual(sum(pool.map(attempt, range(16))), 1)
        self.assertEqual(phi.account("a")["held"], 1)
        self.assertEqual(phi.account("b")["balance"], 1)

    def test_ledger(self):
        phi.reserve("a","req","m")
        with self.assertRaises(ValueError):
            phi.settle("b","req","m",None)
        phi.settle("a","req","m",None)
        self.assertEqual(phi.account("a")["balance"], 1)
        phi.reserve("a","next","m")
        with self.assertRaises(ValueError):
            phi.reserve("a","next","m")
        self.assertTrue(phi.settle("a","next","m",dict(input=7,output=9,cost=.1)))
        self.assertFalse(phi.settle("a","next","m",None))
        self.assertEqual(phi.account("a")["usage"], 1)
        with patch("urllib.request.build_opener") as mock:
            send = mock.return_value.open
            send.side_effect = TimeoutError
            with self.assertRaises(TimeoutError):
                phi.flush()
            send.side_effect = None
            send.return_value.__enter__.return_value.status = 202
            self.assertEqual(phi.flush(), 2)
            self.assertEqual(phi.flush(), 0)
            events = [json.loads(call.args[0].data) for call in send.call_args_list]
            self.assertEqual(events[0], events[1])
            self.assertEqual(events[-1]["data"]["input"], 7)

    @patch.dict(os.environ, OMEGA_LOOPBACK='1')
    def test_trial_credit(self):
        self.assertEqual(phi.statement('a',True)['balance'],11)
        self.assertEqual(phi.statement('a',True)['balance'],11)
        self.assertEqual(phi.statement('b')['balance'],1)
