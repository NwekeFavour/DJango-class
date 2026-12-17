"""
URL configuration for root project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path
from users.views import create_account
from users.views import sign_up
from users.views import getAllUsers
from users.views import getUsers
from users.views import login_page
from users.views import sign_in
from users.views import getUser
from users.views import update_user
from users.views import getAllUsersPage
from users.views import DeleteUser

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/register/', create_account, name='create_account'),
    path('sign-up/', sign_up),
    path('profile/', getUsers),
    path('sign-in/', login_page),
    path('api/users/', getAllUsers),
    path("api/sign-in/", sign_in),
    path('api/user/<int:user_id>/', getUser),
    path('api/update-user/<int:userid>/', update_user),
    path('all-users/', getAllUsersPage),
    path('api/delete/user/<int:userid>/', DeleteUser)
    
]
