# Pattern	Meaning
# ^	Start of string
# a-z	Lowercase letters
# A-Z	Uppercase letters
# 0-9	Numbers
# _	Underscore
# {3,20}	Minimum 3, maximum 20 characters
# $	End of string
# pip install djangorestframework-simplejwt
                                        

from django.shortcuts import render
from django.http import JsonResponse
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password, check_password
import json
import re
from django.contrib.auth import authenticate
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated

from django.views.decorators.csrf import csrf_exempt

# Get the active Django User model
User = get_user_model()


def getUsers(request):
    return render(request, 'users/users.html')

def sign_up(request):
    return render(request, 'users/register.html')

def login_page(request):
    return render(request, 'users/login.html')
 
@csrf_exempt
# 
def create_account(request):
    
    if request.method == "GET":
        return render(request, 'users/register.html')
        

    # Check if the request method is POST
    if request.method == "POST":

        try:

            # Convert the JSON request body into a Python dictionary
            data = json.loads(request.body)

            # Extract the information sent from the frontend
            username = data.get("username")
            first_name = data.get("first_name")
            last_name = data.get("last_name")
            email = data.get("email")
            password = data.get("password")

            # Check if required fields were provided
            if not username or not first_name or not last_name or not email or not password:
                return JsonResponse({
                    "success": False,
                    "message": "Please provide all required fields"
                }, status=400)
                
                
            username_pattern = r"^[a-zA-Z0-9]{5,20}$"
            
            if not re.match(username_pattern, username):
                return JsonResponse({
                    "success": False,
                    "message": "Username must be 5-20 characters and contain only letters, numbers."
                }, status=400)
           
            # Check if email already exists
            if User.objects.filter(email=email).exists() or User.objects.filter(username=username).exists():
                return JsonResponse({
                    "success": False,
                    "message": "Email or username already exists"
                }, status=400)   
                
            # Create the user and save to database
            user = User.objects.create_user(
                username=username,
                first_name=first_name,
                last_name=last_name,
                email=email,
                password=password
            )

            # Send successful response
            return JsonResponse({
                "success": True,
                "message": "User registered successfully",
                "user": {
                    "id": user.id,
                    "fullname": user.first_name + " " + user.last_name,
                    "email": user.email,
                    "username": user.username
                }
            }, status=201)

        except json.JSONDecodeError:
            return JsonResponse({
                "success": False,
                "message": "Invalid JSON data"
            }, status=400)

    # Reject other request methods
    return JsonResponse({
        "success": False,
        "message": "Method not allowed"
    }, status=405)


# def get_all_users(request):

#     # Only allow GET requests
#     if request.method != "GET":
#         return JsonResponse({
#             "success": False,
#             "message": "Method not allowed"
#         }, status=405)

#     # Retrieve all users from the database
#     users = User.objects.all()

#     # Create an empty list to store user details
#     users_list = []

#     # Loop through all users
#     for user in users:

#         users_list.append({
#             "id": user.id,
#             "username": user.username,
#             "first_name": user.first_name,
#             "last_name": user.last_name,
#             "fullname": user.first_name + " " + user.last_name,
#             "email": user.email
#         })

#     # Return all users as JSON
#     return JsonResponse({
#         "success": True,
#         "message": "Users retrieved successfully",
#         "total_users": users.count(),
#         "users": users_list
#     }, status=200)



@api_view(['GET'])
@permission_classes([IsAuthenticated])
def getAllUsers(request):
    if request.method == "GET":
        users = User.objects.all()
        users_list = []
        
        for user in users:   
            users_list.append({
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "first_name": user.first_name,
                "last_name": user.last_name,
            })  
            
        return JsonResponse({
            "success": True,
            "message": "Users retrieved successfully",
            "users": users_list
        })
        
            

# def login(request):

#     # Only allow POST requests
#     if request.method != "POST":
#         return JsonResponse({
#             "success": False,
#             "message": "Method not allowed"
#         }, status=405)

#     try:
#         # Convert JSON request body into Python dictionary
#         data = json.loads(request.body)

#         # Extract login credentials
#         username = data.get("username")
#         password = data.get("password")

#         # Validate required fields
#         if not username or not password:
#             return JsonResponse({
#                 "success": False,
#                 "message": "Username and password are required"
#             }, status=400)

#         # Authenticate the user
#         user = authenticate(
#             request,
#             username=username,
#             password=password
#         )

#         # Check if authentication was successful
#         if user is None:
#             return JsonResponse({
#                 "success": False,
#                 "message": "Invalid username or password"
#             }, status=401)

#         # Generate JWT tokens
#         refresh = RefreshToken.for_user(user)

#         access_token = str(refresh.access_token)
#         refresh_token = str(refresh)

#         # Return successful response
#         return JsonResponse({
#             "success": True,
#             "message": "Login successful",
#             "user": {
#                 "id": user.id,
#                 "username": user.username,
#                 "fullname": user.first_name + " " + user.last_name,
#                 "email": user.email
#             },
#             "tokens": {
#                 "access": access_token,
#                 "refresh": refresh_token
#             }
#         }, status=200)

#     except json.JSONDecodeError:
#         return JsonResponse({
#             "success": False,
#             "message": "Invalid JSON data"
#         }, status=400)
        
        
@csrf_exempt
def sign_in(request):
    if request.method == "POST":
        try:
            data = json.loads(request.body)
            
            username = data.get("username")
            password = data.get("password")
            
            
            if not username or not password or username == "" or password == "":
                return JsonResponse({
                    "success": False,
                    "message": "Username and password are required"
                }, status=400)
                
            if not User.objects.filter(username=username).exists():
                return JsonResponse({
                    "success" : False,
                    "message": "User Doesn't exist please go to create account"
                }, status=400)
            
        

            user = User.objects.filter(username=username).first()
            
            
            if user is None:
                return JsonResponse({
                    "success": False,
                    "message": "Invalid Credntials"
                }, status=400)
            
            if not check_password(password, user.password):
                return JsonResponse({
                    "success": False,
                    "message": "invalid secret credentials"
                }, status=400)
            
            refresh = RefreshToken.for_user(user)
            refresh_token = str(refresh)
            access_token = str(refresh.access_token)
            
            
            return JsonResponse({
                "success": True,
                "message": "User Logged IN successfully",
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "username": user.username,
                    "fullname": user.first_name + " " + user.last_name,
                },
                "tokens": {
                    "access_token" : access_token,
                    "refresh_token": refresh_token
                }
            }, status=200)
        
        except json.JSONDecodeError:
            return JsonResponse({
                "success": False,
                "message": "Invalid JSON data"
            }, status=400)