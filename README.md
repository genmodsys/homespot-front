# HomeSpot - Frontend

HomeSpot is no Spotify clone, it's for managing the personal music collection from Spotify, browsing and playing albums of your library.

It is a combination of **Angular** and **Spring Boot** for a simple overview of your albums and for controlling like a local music collection on a media server.

Album **information** is imported from Spotify and stored in a local database. Not the mediafiles.

I don't see the fun managing hundreds of albums with the official Spotify client, so I'm starting my own one - also to learn Spring/Angular.


<img width="778" height="427" alt="main" src="https://github.com/user-attachments/assets/15ead7e2-69c4-46e3-89d0-19b00ed6aa9b" />


## Features

Searching is beside artist or album also the album copyright, allowing to search for special labels like the audiophiles ECM, Chesky.

The glasses icon does a search on music-map.de to find similar artists and filters your own collection by albums found there.

Selecting the image in the playbar shows the current playing album in the tracklisting. If it is not in the database (maybe you started it already with your phone) a small download button shows up for importing it.

The clipboard icon in the tracklisting copies the album URI to clipboard. If you want a specific album for the alarm clock, paste it there.

A sleep timer with predefined values may be set.

Albums can be rated by number. 


## Architecture

This Angular part needs the Spring backend for controlling any Spotify connect device.
The backend as a build an source can be found here

[HomeSpot-Backend](https://github.com/genmodsys/homespot-back)

It is meant to run on one machine permanently, with either the official Spotify client on and connected to your stereo OR for example Raspberry with raspotify or some other Spotify Connect client. 

They both do not need to run there, HomeSpot is the control for connect clients. 


## Spotify Authentication

You need to setup a Spotify developer account as described below. 

On startup you get to the Login for your Spotify account. After success it redirects you to the Angular frontend.

Any call to the backend then uses that single user logged in and refreshes the access token automatically, there is no need for session handling or anything else on the front.


## Playback and Settings

Select a Spotify Connect device in the settings. Playback will always activate that device.

Import the library in settings.


## Local Database

Adding or removing albums in HomeSpot only changes the local database not the *real* Spotify library.
If an album not stored in the database is actual playing, you can add it easy.

## Requirements

    * Node.js
    * npm
    * Angular CLI

## Installation

Clone from repository:

    git clone https://github.com/genmodsys/homespot-frontend.git

Install dependencies:

    npm ci

## Development

Start server:

    ng serve

    http://localhost:4200

## Build

    ng build --configuration production

The generated files are located in:

    dist/

    
## Build versions 
  
Since HomeSpot uses two technologies, I created builds for each, if one doesn’t want to configure both development environments. 

[HomeSpot-Backend](https://github.com/genmodsys/homespot-back/releases/latest)

[HomeSpot-Frontend](https://github.com/genmodsys/homespot-front/releases/latest)

  
## Configure Spotify access

You need a Spotify Developer account on developer.spotify.com and create an app to get your Client ID and Client Secret. Also set the redirect URI on that page to: 

`http://127.0.0.1:8080/login/oauth2/code/spotify`

Rename your application.yml.example to application.yml and set your IDs. 


## Configuration for the backend

Configuration parameters are in `config.properties`

| Parameter | Description |
|---|---|
| `MAX_IMPORTS` | Maximum number of albums imported on one refresh.  |
| `IMPORT_TRACKS` | If `true` import tracks at the same time. |
| `REDIRECTION_URL` | The redirect after login to front- or just backend |
| `CORS_ALLOW` | Allow access from the backend running on a different host (DEV) |
| `OPEN_BROWSER` | On start open URL from STARTUP_URL. Unit Tests don't evaluate and will never open. 
| `STARTUP_URL` | Go to Spotify Login or start without authentication |

**Note:** Importing a large number of albums with their tracks at once may result in Spotify rate limiting ("Too Many Requests") and block the account temporarily.
The WEB-API access - you still will be able to listen music.

Default values are safe enough for a try-out.

Adding tracks to an album stored without tracks can be done with a select on the album text and then the download icon in tracklisting.


## First Start

1.  Configure your Spotify Client ID and Client Secret in `application.yml` of the backend.
2.  Start the frontend with `ng serve`
3.  Start the backend from the build downloaded or compiled in a folder with jar- and yml-file and type

    `java -jar homespot-0.1.0.jar`
    
4.  You will be redirected to Spotify for authentication.
5.  After successful login you will be redirected to the UI.
6.  Start the initial import through settings.
7.  Select a play device in settings.
   

