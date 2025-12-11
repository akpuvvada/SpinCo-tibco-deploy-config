var tibcoDeployToolApp = angular.module('tibcoDeployTool', ['ngRoute']);

// configure our routes
tibcoDeployToolApp.config(function($routeProvider) {
    $routeProvider
        // route for the home/upload page
        .when('/', {
            templateUrl : 'upload.html',
            controller  : 'uploadController'
        })

        // route for the configuration page
        .when('/configuration', {
            templateUrl : 'configuration.html',
            controller  : 'configurationController'
        });
});

tibcoDeployToolApp.constant('SETTINGS', 
    {
        "machinesUrl": {
            "DEV": "https://dev.enterpriseservices.bwt3.com/devcoe/tibco/integration/deployconfig/fetchmachineinfo",
            "QA": "https://dev.enterpriseservices.bwt3.com/devcoe/tibco/integration/deployconfig/fetchmachineinfo",
            "STG": "https://dev.enterpriseservices.bwt3.com/devcoe/tibco/integration/deployconfig/fetchmachineinfo",
            "PROD": "https://dev.enterpriseservices.bwt3.com/devcoe/tibco/integration/deployconfig/fetchmachineinfo",
            "DR": "https://dev.enterpriseservices.bwt3.com/devcoe/tibco/integration/deployconfig/fetchmachineinfo"
        },
        "uploadUrl": {
            "DEV": "https://dev.enterpriseservices.bwt3.com/devcoe/tibco/integration/deployconfig/createdeployconfig",
            "QA": "https://dev.enterpriseservices.bwt3.com/devcoe/tibco/integration/deployconfig/createdeployconfig",
            "STG": "https://dev.enterpriseservices.bwt3.com/devcoe/tibco/integration/deployconfig/createdeployconfig",
            "PROD": "https://dev.enterpriseservices.bwt3.com/devcoe/tibco/integration/deployconfig/createdeployconfig",
            "DR": "https://dev.enterpriseservices.bwt3.com/devcoe/tibco/integration/deployconfig/createdeployconfig"
        },
        "basicAuth": {
            "DEV": "Basic dnJzdHVzcl9kZXZfdGliOnZyc3Rwd2RfZGV2X3RpYg==",
            "QA": "Basic dnJzdHVzcl9kZXZfdGliOnZyc3Rwd2RfZGV2X3RpYg==",
            "STG": "Basic dnJzdHVzcl9kZXZfdGliOnZyc3Rwd2RfZGV2X3RpYg==",
            "PROD": "Basic dnJzdHVzcl9kZXZfdGliOnZyc3Rwd2RfZGV2X3RpYg==",
            "DR": "Basic dnJzdHVzcl9kZXZfdGliOnZyc3Rwd2RfZGV2X3RpYg=="
        }
        //"uploadUrl": "http://localhost:9000/earUpload"
    }
);
