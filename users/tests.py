import json

from django.contrib.auth import get_user_model
from django.test import TestCase
from django.urls import reverse


class CreateAccountTests(TestCase):
    def post_account(self, **data):
        return self.client.post(
            reverse("create_account"),
            data=json.dumps(data),
            content_type="application/json",
        )

    def test_creates_user_and_hashes_password(self):
        response = self.post_account(
            fullname="Ada Lovelace",
            email="ada@example.com",
            password="A-long-unique-password-849!",
        )

        self.assertEqual(response.status_code, 201)
        user = get_user_model().objects.get(email="ada@example.com")
        self.assertEqual(user.username, "ada@example.com")
        self.assertEqual(user.first_name, "Ada")
        self.assertEqual(user.last_name, "Lovelace")
        self.assertTrue(user.check_password("A-long-unique-password-849!"))
        self.assertNotIn("password", response.json()["user"])

    def test_rejects_duplicate_email(self):
        User = get_user_model()
        User.objects.create_user(
            username="ada@example.com",
            email="ada@example.com",
            password="Existing-password-849!",
        )

        response = self.post_account(
            email="ADA@example.com",
            password="A-long-unique-password-849!",
        )

        self.assertEqual(response.status_code, 409)
        self.assertEqual(User.objects.count(), 1)

    def test_rejects_invalid_password(self):
        response = self.post_account(
            email="ada@example.com",
            password="password",
        )

        self.assertEqual(response.status_code, 400)
        self.assertIn("errors", response.json())
        self.assertFalse(
            get_user_model().objects.filter(email="ada@example.com").exists()
        )


class SignInTests(TestCase):
    def setUp(self):
        get_user_model().objects.create_user(
            username="ada@example.com",
            email="ada@example.com",
            password="A-long-unique-password-849!",
        )

    def post_sign_in(self, **data):
        return self.client.post(
            "/api/sign-in/",
            data=json.dumps(data),
            content_type="application/json",
        )

    def test_signs_in_with_matching_password(self):
        response = self.post_sign_in(
            username="ada@example.com",
            password="A-long-unique-password-849!",
        )

        self.assertEqual(response.status_code, 200)
        self.assertTrue(response.json()["success"])
        self.assertIn("access_token", response.json()["tokens"])

    def test_rejects_wrong_password(self):
        response = self.post_sign_in(
            username="ada@example.com",
            password="Wrong-password-849!",
        )

        self.assertEqual(response.status_code, 400)
        self.assertFalse(response.json()["success"])
