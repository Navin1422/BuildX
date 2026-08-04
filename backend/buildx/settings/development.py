from .base import *

DEBUG = True
ALLOWED_HOSTS = ['*']

# Allow preview dev servers (ports 4000-4999) to communicate with the API
CORS_ALLOW_ALL_ORIGINS = True
