"""Tests for demo command-line weather controls."""

import io
import json
import unittest
from unittest.mock import patch

import demo_m3


class DemoCommandTests(unittest.TestCase):
    @patch("demo_m3.generate_travel_insights")
    def test_weather_is_enabled_by_default(
        self, mock_generate: unittest.mock.Mock
    ) -> None:
        mock_generate.return_value = {"weather": {"data_status": "live"}}
        output = io.StringIO()

        with patch("sys.stdout", output):
            demo_m3.main([])

        self.assertTrue(mock_generate.call_args.kwargs["include_weather"])
        self.assertEqual(json.loads(output.getvalue())["weather"]["data_status"], "live")

    @patch("demo_m3.generate_travel_insights")
    def test_no_weather_flag_disables_weather_explicitly(
        self, mock_generate: unittest.mock.Mock
    ) -> None:
        mock_generate.return_value = {"weather": {"data_status": "not_requested"}}
        output = io.StringIO()

        with patch("sys.stdout", output):
            demo_m3.main(["--no-weather"])

        self.assertFalse(mock_generate.call_args.kwargs["include_weather"])
        self.assertEqual(
            json.loads(output.getvalue())["weather"]["data_status"],
            "not_requested",
        )


if __name__ == "__main__":
    unittest.main()
