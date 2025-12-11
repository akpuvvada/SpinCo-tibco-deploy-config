var tibcoDeployToolApp = angular.module('tibcoDeployTool');

tibcoDeployToolApp.controller('configurationController', function($scope, $rootScope, $http, $window, $location, service, SETTINGS) {
    $scope.configObject = {};

    /* COMMON METHODS */
    var getUniqueValuesInArray = function(value, index, self) { 
        return self.indexOf(value) === index;
    }
    
    var tokenizeAndGet = function(inputString, delimiter, index){
        var parts = inputString.split(delimiter);
        var outputString="";
        if(parts.length > 1){
            outputString = parts[index];
        }
        return outputString;
    }

    var getMatchingMachines = function (array1, array2){
        var result = array1.filter(function(item1) {
            for (var i in array2) {
              if (item1 === array2[i]) { return true; }
            };
            return false;
        });
        return result;
    }

    var getAsArray = function(object){
        if(Array.isArray(object)){
            return object;
        }else{
            return [object];
        }
    }

    var createVersionMachineArray = function(inputArray){
        var returnArray = {};
        angular.forEach(inputArray, function(item){
            if(!returnArray[item.version]){
                var versionObj = {};
                versionObj.location = item.location;
                var machinesArray = [];
                machinesArray.push(item.machine);
                versionObj.machines = machinesArray;
                returnArray[item.version] = versionObj;
            }else{
                var versionObj = returnArray[item.version];
                versionObj.machines.push(item.machine);
            }
        });
        return returnArray;
    }

    var createPluginMachineArray = function(inputArray){
        var machinesArray = [];
        angular.forEach(inputArray, function(item){
            if(machinesArray.indexOf(item.machine) == -1){
                machinesArray.push(item.machine);
            }
        });
        return machinesArray;
    }

    var filterMachinesByPlugins = function(products, pluginMachines){
        var filteredMachines = {};
        angular.forEach(products, function(verionObject, version){
            var filteredMachine = {};
            var matchingMachines = getMatchingMachines(pluginMachines, verionObject.machines);
            filteredMachine.location = verionObject.location;
            filteredMachine.machines = matchingMachines;
            if(matchingMachines && matchingMachines.length > 0){
                filteredMachines[version] = filteredMachine;
            }
        });
        return filteredMachines;
    };

    var getListOfAdaptersFromXML = function(){
        var xmlObject = $scope.domObject;
        var root = xmlObject.application;
        var adapters;
        if(root.services.adapter){
            adapters = getAsArray(root.services.adapter);
            
            var adaptersInXML = {};
            $scope.configObject.adapterMaxHeapSize = {};
            angular.forEach(adapters, function(adapter){ 
                
                var bindingObject;
                bindingObject = getAsArray(adapter.bindings.binding)[0];
                
                var adapterName = tokenizeAndGet(adapter._name, ".", 0);
                adaptersInXML[adapterName] = bindingObject.product.type;
                
                $scope.configObject.adapterMaxHeapSize[adapterName] = "512";
            });
            
            $scope.adaptersInXML = adaptersInXML;
        } 
    };

    var getListOfProcessesFromXML = function(){
        
        var xmlObject = $scope.domObject;
        var root = xmlObject.application;
        var bwProcesses;
        if(root.services.bw){
            bwProcesses = getAsArray(root.services.bw);
            
            var bwProcessesInXML = [];

            $scope.configObject.lbMachines = {};
            $scope.configObject.ftMachines = {};
            $scope.configObject.singleMachines = {};

            $scope.configObject.deploymentType= {};
            $scope.configObject.bwMaxHeapSize= {};
            $scope.configObject.maxJobs= {};
            $scope.configObject.flowLimit= {};
            $scope.configObject.starters= {};
            angular.forEach(bwProcesses, function(bwProcess){

                var bwProcessName = tokenizeAndGet(bwProcess._name, ".", 0);
                bwProcessesInXML.push(bwProcessName);

                $scope.configObject.ftMachines[bwProcessName] = [{id: '1', type:'Primary'}, {id: '2', type:'Secondary'}];
                $scope.configObject.singleMachines[bwProcessName] = [{id: '1'}];
                
                $scope.configObject.deploymentType[bwProcessName]= "single-node";
                $scope.configObject.bwMaxHeapSize[bwProcessName] = "512";

                var bwStarterMaxJobs = {};
                var bwFlowLimitObject = {};

                var bwProcessStarters = [], starters = [];

                if(bwProcess.bwprocesses && bwProcess.bwprocesses.bwprocess){
                    if(bwProcess.bwprocesses.bwprocess.length > 1){
                        bwProcessStarters = bwProcess.bwprocesses.bwprocess;
                    }else{
                        bwProcessStarters = [bwProcess.bwprocesses.bwprocess];
                    }
                    
                } 
                $scope.configObject.starters[bwProcessName] = {};
                angular.forEach(bwProcessStarters, function(bwProcessStarter){
                    var starter = {};
                    
                    starter.name = bwProcessStarter._name;
                    starter.displayName = getStarterName(bwProcessStarter._name);
                    starter.type = bwProcessStarter.starter;
                    starter.maxJobs = "0";
                    starter.flowLimit = 1;
                    $scope.configObject.starters[bwProcessName][bwProcessStarter._name] = starter;
                });
                

                var bindingList = getAsArray(bwProcess.bindings.binding);
                
                if($rootScope.dataObject.inputType == "XML"){
                    var lbMachinesList = [];
                    angular.forEach(bindingList, function(binding, index){
                        lbMachinesList.push({
                            id: index+1
                        });
                    });
                    $scope.configObject.lbMachines[bwProcessName] = lbMachinesList;
                }else{
                    $scope.configObject.lbMachines[bwProcessName] = [{id: '1'}, {id: '2'}];
                }
            });
            bwProcessesInXML = bwProcessesInXML.filter(getUniqueValuesInArray);
            $scope.bwProcessesInXML = bwProcessesInXML;
            //console.log($scope.configObject);
        } 
    };

    var setDefaultValuesForProcessArchives = function(){
        
        $scope.configObject.deploymentType= {};
        $scope.configObject.bwMaxHeapSize= {};
        $scope.configObject.maxJobs= {};
        $scope.configObject.flowLimit= {};
        angular.forEach($scope.bwProcessesInXML, function(bwProcess){

            $scope.configObject.lbMachines[bwProcess] = [{id: '1'}, {id: '2'}];
            $scope.configObject.ftMachines[bwProcess] = [{id: '1', type:'Primary'}, {id: '2', type:'Secondary'}];
            $scope.configObject.singleMachines[bwProcess] = [{id: '1'}];

            
            $scope.configObject.deploymentType[bwProcess]= "single-node";
            $scope.configObject.bwMaxHeapSize[bwProcess] = "512";
            $scope.configObject.maxJobs[bwProcess] = "0";
            $scope.configObject.flowLimit[bwProcess] = 1;
        });
    }

    var removeSpacesInBindingNames = function(){
        var root = $scope.domObject.application;
        var adapters = [], bwProcesses = [];
        if(root.services.adapter){
            adapters = getAsArray(root.services.adapter);
        }

        angular.forEach(adapters, function(adapter){
            if(adapter._name){
                adapter._name = adapter._name.replace(/ /g,"_");
            }
        });

        if(root.services.bw){
            bwProcesses = getAsArray(root.services.bw);
        }
        
        angular.forEach(bwProcesses, function(bwObject){
            if(bwObject._name){
                bwObject._name = bwObject._name.replace(/ /g,"_");
            }
        });
    }

    var getCommentFromXML = function(xmlString){
        if(xmlString.indexOf("<!--") != -1 && xmlString.indexOf("-->") != -1){
            return xmlString.substring(xmlString.indexOf("<!--"),xmlString.indexOf("-->")+3);
        }
    }

    var getStarterName = function(fullString){
        var substr = fullString.substring(fullString.lastIndexOf("/")+1);
        return substr.substring(0, substr.indexOf("."));
    }

    var getProducts = function(){
        var machinesAPIUrl = SETTINGS.machinesUrl[$rootScope.dataObject.environment];
        
        $http.get(machinesAPIUrl, {
                    transformRequest: angular.identity,
                    headers: {'Authorization': SETTINGS.basicAuth[$rootScope.dataObject.environment]}
                })
        .success(function(response) {
            var domains = response.MachineInfo;
            var domainsObject = {};

            for(a=0;a<domains.length;a++){
                
                var domainName = domains[a].Domain;
                if(a == 0 && !$scope.configObject.domain){
                    $scope.configObject.domain = domainName;
                }
                var productDetails = domains[a].ProductDetails;
                var bwProducts, adapterProducts = {};
                for(i=0;i<productDetails.length;i++){
                    var productDetail = productDetails[i];
                    if(productDetail.softwaretype == "BW"){
                        bwProducts = createVersionMachineArray(productDetail.product);
                    }else if(productDetail.softwaretype == "adadb" || productDetail.softwaretype == "adfiles" || productDetail.softwaretype == "adr3" || productDetail.softwaretype == "adtera"){
                        var adapterType = productDetail.softwaretype;
                        if(adapterType == "adadb"){
                            var adbArray = createVersionMachineArray(productDetail.product);
                            adapterProducts["adb"] = adbArray;
                            adapterProducts["adadb"] = adbArray;
                        }else{
                            adapterProducts[productDetail.softwaretype] = createVersionMachineArray(productDetail.product);
                        }
                        
                    }
                }
                //Get list of machines based on plugins now. 
                //DOING THIS IN A SEPARATE LOOP BECAUSE, THE LIST OF PRODUCTS UNDER EACH VERSION IS NEEDED BY THIS POINT.
                var plugins = domains[a]['plug-ins'];
                var restPluginList, salesForcePluginList, restPlusSalesForcePluginList = [];
                if(plugins != null) {
                for(i=0;i<plugins.length;i++){
                    var plugin = plugins[i];
                    if(plugin.softwaretype.toUpperCase() == "REST AND JSON"){
                        restPluginList = createPluginMachineArray(plugin.product);
                    }else if(plugin.softwaretype.toUpperCase() == "SALESFORCE"){
                        salesForcePluginList = createPluginMachineArray(plugin.product);
                    }
                }}
                /* restPlusSalesForcePluginList = restPluginList.concat(salesForcePluginList.filter(function (item) {
                    return restPluginList.indexOf(item) < 0;
                })); */
                
                if(restPluginList && salesForcePluginList){
                    restPlusSalesForcePluginList = restPluginList.filter(function (item) {
                        return salesForcePluginList.indexOf(item) > -1;
                    });
                }

                var machinesList = {};
                //REST
                //machinesList['REST'] = filterMachinesByPlugins(bwProducts, restPluginList);
                machinesList['REST'] = "";
                
                //SF
                //machinesList['SF'] = filterMachinesByPlugins(bwProducts, salesForcePluginList);
                machinesList['SF'] = "";
                
                //REST+SF
                //machinesList['RESTSF'] = filterMachinesByPlugins(bwProducts, restPlusSalesForcePluginList);
                machinesList['RESTSF'] = "";
                
                //NONE
                machinesList['none'] = bwProducts;

                domainsObject[domainName] = {
                    "machinesList": machinesList,
                    "bwProducts":bwProducts,
                    "adapterProducts":adapterProducts
                }

            }
            
            $scope.domainsObject = domainsObject;
            $scope.updateDomain();
            
            $scope.productDataLoaded = true;
            service.showHideElement("left-loading", false);
        })
        .error(function(){
            service.showHideElement("left-loading", false);
            service.showHideElement("products-error", true, "Error invoking 'fetchmachineinfo' API");
        });
    };

    function showSuccessMessage(message){
        /* Display message*/
        var buttonMessageElement = document.getElementById("buttons-message");
        buttonMessageElement.innerHTML = message;
        buttonMessageElement.setAttribute("class", "buttons-message");

        /* Hide message after 3 seconds */
        setTimeout(function(){
            buttonMessageElement.innerHTML = '';
            buttonMessageElement.setAttribute("class", "");
        }, 3000);
    }

    function getXMLWithComments(){
        var x2js = new $window.X2JS();
        var xmlString = x2js.json2xml_str($scope.domObject);
        var additionalText = '<?xml version="1.0" encoding="UTF-8"?>';

        var timeTaken = new Date().getTime() - $rootScope.requestStart;
        var timeComments = "<!--Total time taken (in milliseconds): "+timeTaken+" -->";
        var modifiedByComments = $scope.comments ? $scope.comments : "";
        return additionalText + modifiedByComments + timeComments + xmlString;
    }

    function updateComments(){
        var commentsText = "<!--This file has been generated using the 'Deploy File Config Generator' tool by "+$rootScope.dataObject.sso+" on "+new Date()+" for domain:"+$scope.configObject.domain+"-->";
        $scope.comments = commentsText;
    }

    function prepopopulateForm(){

        if($rootScope.dataObject.inputType == 'XML'){
            var xml = $scope.domObject;
            var root = xml.application;
            var formData = $scope.configObject;
            
            //Set Location
            var location = root._name;
            $scope.configObject.location = location.substring(0, location.lastIndexOf("/"));

            //Set BW process values
            var bwProcesses = [];
            if(root.services.bw){
                bwProcesses = getAsArray(root.services.bw);
            }
            
            formData.bwVersion = {};
            formData.deploymentType = {};
            formData.bwLocation = {};
            formData.bwMaxHeapSize = {};
            formData.maxJobs = {};
            formData.flowLimit = {};
            formData.starters = {};
            angular.forEach(bwProcesses, function(bwObject){
                var bwName = tokenizeAndGet(bwObject._name, ".", 0);
                
                var bindingList = getAsArray(bwObject.bindings.binding);
                
                if(bindingList.length == 1){
                    formData.deploymentType[bwName] = "single-node";
                    formData.singleMachines[bwName][0].name = bindingList[0].machine;
                    formData.singleMachines[bwName][0].bindingName = bindingList[0]._name;

                }else if(bwObject.isFt == "true"){
                    
                    formData.deploymentType[bwName] = "fault-tolerant";

                    formData.ftMachines[bwName][0].name = bindingList[0].machine;
                    formData.ftMachines[bwName][0].bindingName = bindingList[0]._name;

                    formData.ftMachines[bwName][1].name = bindingList[1].machine;
                    formData.ftMachines[bwName][1].bindingName = bindingList[1]._name;
                }else{
                    formData.deploymentType[bwName] = "load-balanced";
                    angular.forEach(bindingList, function(binding, index){
                        formData.lbMachines[bwName][index].name = bindingList[index].machine;
                        formData.lbMachines[bwName][index].bindingName = bindingList[index]._name;
                    });
                }
                
                formData.bwVersion[bwName] = bindingList[0].product.version;
                formData.bwLocation[bwName] = bindingList[0].product.location;
                if(bindingList[0].setting && bindingList[0].setting.java){
                    formData.bwMaxHeapSize[bwName] = bindingList[0].setting.java.maxHeapSize;
                }else{
                    formData.bwMaxHeapSize[bwName] = "512";
                }

                var bwProcessesList;
                if(bwObject.bwprocesses && bwObject.bwprocesses.bwprocess){
                    bwProcessesList = getAsArray(bwObject.bwprocesses.bwprocess);
                    formData.starters[bwName] = {};
                    angular.forEach(bwProcessesList, function(bwStarterProcess){ 
                        var starter = {};
                        starter.name = bwStarterProcess._name;
                        starter.displayName = getStarterName(bwStarterProcess._name);
                        starter.type = bwStarterProcess.starter;
                        starter.maxJobs = bwStarterProcess.maxJob ? bwStarterProcess.maxJob : "0";
                        starter.flowLimit = bwStarterProcess.flowLimit ? parseInt(bwStarterProcess.flowLimit, 10) : 1;
                        formData.starters[bwName][bwStarterProcess._name] = starter;
                    });
                    /*formData.starters[bwName] = starters;
                    formData.maxJobs[bwName] = bwProcessesList[0].maxJob ? bwProcessesList[0].maxJob : "0";
                    formData.flowLimit[bwName] = bwProcessesList[0].flowLimit ? parseInt(bwProcessesList[0].flowLimit, 10) : 1; */

                }
            });
            
            //Adapter Settings
            var adapters = [];
            if(root.services.adapter){
                adapters = getAsArray(root.services.adapter);
            }

            formData.adapterVersion = {};
            formData.adapterMaxHeapSize = {};
            formData.adapterMachine = {};
            formData.adapterBindingName = {};
            angular.forEach(adapters, function(adapter){ 
                var adapterName = tokenizeAndGet(adapter._name, ".", 0);
                
                var bindingObject = getAsArray(adapter.bindings.binding)[0];
                
                formData.adapterVersion[adapterName] = bindingObject.product.version;
                formData.adapterMachine[adapterName] = bindingObject.machine;
                formData.adapterBindingName[adapterName] = bindingObject._name;
                if(bindingObject.setting && bindingObject.setting.java){
                    formData.adapterMaxHeapSize[adapterName] = bindingObject.setting.java.maxHeapSize;
                }else{
                    formData.adapterMaxHeapSize[adapterName] = "512";
                }

            });
        }
    }

    var getSpecificAdapterSettings = function(adapterType, adapterName){
        var inputData = $scope.configObject;
        //ADR3 Settings
        var settings = {};
        var version = inputData.adapterVersion[adapterName];
        settings.version = version;
        
        if($scope.adapterProducts[adapterType][version]){
            settings.location = $scope.adapterProducts[adapterType][version].location;
        }
        settings.machine = inputData.adapterMachine[adapterName];
        settings.maxHeapSize = inputData.adapterMaxHeapSize[adapterName];
        return settings;
    }
    /* END OF COMMON METHODS */

    /*METHODS CALLED FROM VIEW */
    $scope.addMachineField = function(bwProcess){
        var lbMachineNo = $scope.configObject.lbMachines[bwProcess].length+1;
        $scope.configObject.lbMachines[bwProcess].push({'id':lbMachineNo});
    };

    $scope.removeMachineField = function(bwProcess, index){
        $scope.configObject.lbMachines[bwProcess].splice(index, 1);
    };

    $scope.updateAllSettings = function(){
        $scope.updateBWSettings();
        $scope.updateAdapterSettings();
        showSuccessMessage("Settings updated !");
    }

    $scope.updateAll = function(){
        var bwForm = document.getElementById('bwForm');
        var adaptersForm = document.getElementById('adaptersForm');

        //var updateAllButton = document.querySelector('button');

        // Form is invalid!
        if (!bwForm.checkValidity()) {
            // Create the temporary button, click and remove it
            var bwButton = document.getElementById('bwButton');
            bwButton.click();
        } else {
            if (!adaptersForm.checkValidity()) {
                // Create the temporary button, click and remove it
                var adapterButton = document.getElementById('adapterButton');
                adapterButton.click();
            } else {
                $scope.updateBWSettings();
                $scope.updateAdapterSettings();
                showSuccessMessage("Settings updated !");
            }
        }
    }

    $scope.updateBWSettings = function(){
        var xmlObject = $scope.domObject;
        var root = xmlObject.application;
        var inputData = $scope.configObject;
        //console.log(inputData);
        //Update location
        if(inputData.location){
            var nameParts = root._name.split("/");
            if(nameParts.length > 1){
                root._name = inputData.location + "/" +nameParts[nameParts.length-1];
            }else{
                root._name = inputData.location + "/" +nameParts[0];
            }
        }
        
        //Remove httpRepoInstance & rvRepoInstance
        if(root.repoInstances){
            if(root.repoInstances.httpRepoInstance){
                delete root.repoInstances.httpRepoInstance;
            }

            if(root.repoInstances.rvRepoInstance){
                delete root.repoInstances.rvRepoInstance;
            }
        }
        var bwProcesses = [];
        if(root.services.bw){
            bwProcesses = getAsArray(root.services.bw);
        }
        
        angular.forEach(bwProcesses, function(bwObject){

            var bwProcessName = tokenizeAndGet(bwObject._name, ".", 0);

            var deploymentType = inputData.deploymentType[bwProcessName];
            var bwVersion = inputData.bwVersion[bwProcessName];
            
            var bwLocation="";
            if($scope.bwProducts[bwProcessName][bwVersion]){
                bwLocation = $scope.bwProducts[bwProcessName][bwVersion].location;
            }

            var ftMachines = inputData.ftMachines[bwProcessName];
            var lbMachines = inputData.lbMachines[bwProcessName];
            var singleMachines = inputData.singleMachines[bwProcessName];
            var machineMap = {};

            if(deploymentType == 'fault-tolerant'){
                angular.forEach(ftMachines, function(ftMachine){
                    var machine = {};
                    machine.name = ftMachine.name;
                    machine.bindingName = ftMachine.bindingName;
                    machineMap[ftMachine.type] = machine;
                });
            }else if(deploymentType == 'load-balanced'){
                angular.forEach(lbMachines, function(lbMachine){
                    var machine = {};
                    machine.name = lbMachine.name;
                    machine.bindingName = lbMachine.bindingName;
                    machineMap[lbMachine.id-1] = machine;
                    
                });
            }else{
                var machine = {};
                machine.name = singleMachines[0].name;
                machine.bindingName = singleMachines[0].bindingName;
                machineMap[0] = machine;
            }
            //Update <bw> tag and all its information.

            var extraBindingObjects = [];
            //Set isFt Value
            bwObject.isFt = deploymentType == "fault-tolerant" ? true : false;

            var bwName = bwObject._name;
            var bindingList = [], bindingObject = getAsArray(bwObject.bindings.binding)[0];
            
            bindingList.push(bindingObject);

            var bindingProduct = {
                "type": "BW",
                "version": bwVersion,
                "location": bwLocation
            };
            bindingObject.product = bindingProduct;

            var shutdown = angular.copy(bindingObject.shutdown);
            delete bindingObject.shutdown;
            var bindingSettingJavaOptions = {
                "initHeapSize": 32,
                "maxHeapSize": inputData.bwMaxHeapSize[bwProcessName],
                "threadStackSize": 256
            };
            var bindingSetting = {
                "startOnBoot": false,
                "enableVerbose":false,
                "maxLogFileSize":20000,
                "maxLogFileCount":5,
                "threadCount":8,
                "java": bindingSettingJavaOptions
            }
            bindingObject.setting = bindingSetting;
            //Setting it here specifically because 'ftWeight' element HAS to occur between setting and shutdown.
            bindingObject.ftWeight = 0;
            bindingObject.shutdown = shutdown;

            if(deploymentType == 'fault-tolerant'){
                //Set values for primary in FT.
                bindingObject.machine = machineMap['Primary'].name;
                bindingObject.ftWeight = 500;
                bindingObject._name = bwProcessName;
                if(machineMap['Primary'].bindingName){
                    bindingObject._name = machineMap['Primary'].bindingName;
                }

                //'bindingObject' is for primary in FT. Clone it and change proprs for secondary.
                var secondarBindingObject = angular.copy(bindingObject);
                secondarBindingObject.machine = machineMap['Secondary'].name;
                secondarBindingObject._name = bindingObject._name+"-1";
                if(machineMap['Secondary'].bindingName){
                    secondarBindingObject._name = machineMap['Secondary'].bindingName;
                }
                secondarBindingObject.ftWeight = 100;
                bindingList.push(secondarBindingObject);
            }else if(deploymentType == 'load-balanced'){
                //delete ftWeight because it is not necessary for LB and single node.
                delete bindingObject.ftWeight;
                bindingObject.machine = machineMap[0].name;
                bindingObject._name = bwProcessName;
                if(machineMap[0].bindingName){
                    bindingObject._name = machineMap[0].bindingName;
                }

                //number of replica bindings to be added (based on user's selection for LB).
                var numberOfExtraBindings = Object.keys(machineMap).length - 1;
                
                for(i=1;i<=numberOfExtraBindings;i++){
                    var extraBindingObject = angular.copy(bindingObject);
                    extraBindingObject._name = bindingObject._name+"-"+i;
                    if(machineMap[i].bindingName){
                        extraBindingObject._name = machineMap[i].bindingName;
                    }
                    extraBindingObject.machine = machineMap[i].name;
                    bindingList.push(extraBindingObject);
                }
            }else{
                //delete ftWeight because it is not necessary for LB and single node.
                delete bindingObject.ftWeight;
                bindingObject.machine = machineMap[0].name;
                bindingObject._name = bwProcessName;
                if(machineMap[0].bindingName){
                    bindingObject._name = machineMap[0].bindingName;
                }
            }

            bwObject.bindings.binding = bindingList;

            //Set MaxJobs and Flow Limit
            if(bwObject.bwprocesses && bwObject.bwprocesses.bwprocess){
                var bwProcesses = getAsArray(bwObject.bwprocesses.bwprocess);
                
                /* var maxJobsList = inputData.starters[bwProcessName].maxJobs;
                var flowLimitList = inputData.flowLimit[bwProcessName]; */
                angular.forEach(bwProcesses, function(bwProcessesElement){
                    var starterName = bwProcessesElement._name;
                    bwProcessesElement.maxJob = inputData.starters[bwProcessName][starterName].maxJobs;
                    bwProcessesElement.flowLimit = inputData.starters[bwProcessName][starterName].flowLimit;
                });
                //console.log(inputData);
               /* angular.forEach(bwProcesses, function(bwProcessesElement){
                    bwProcessesElement.maxJob= maxJobsList[bwProcessesElement._name];
                    bwProcessesElement.flowLimit= flowLimitList[bwProcessesElement._name];
                     bwProcessesElement.maxJob= inputData.maxJobs[bwProcessName];
                    bwProcessesElement.flowLimit= inputData.flowLimit[bwProcessName]; 
                });*/
            }
        });
        //Add timestmap and sso comments to XML
        updateComments();

        showSuccessMessage("BW Settings updated !");
    }

    $scope.updateAdapterSettings = function(){
        var xmlObject = $scope.domObject;
        var root = xmlObject.application;
        
        var adapters = getAsArray(root.services.adapter);
        
        angular.forEach(adapters, function(adapter){ 

            var bindingObject = getAsArray(adapter.bindings.binding)[0];
            
            var adapterName = tokenizeAndGet(adapter._name, ".", 0);
            bindingObject._name = adapterName;
            
            
            var thisAdapterSettings = getSpecificAdapterSettings(bindingObject.product.type, adapterName);
            
            bindingObject.machine = thisAdapterSettings.machine;
            var bindingProduct = {
                "type": bindingObject.product.type,
                "version": thisAdapterSettings.version,
                "location": thisAdapterSettings.location
            };
            bindingObject.product = bindingProduct;
    
            var bindingSettingJavaOptions = {
                "initHeapSize": 32,
                "maxHeapSize": thisAdapterSettings.maxHeapSize,
                "threadStackSize": 256
            };

            var bindingSetting = {
                "startOnBoot": false,
                "enableVerbose":false,
                "maxLogFileSize":20000,
                "maxLogFileCount":5,
                "java": bindingSettingJavaOptions
            }
            bindingObject.setting = bindingSetting;
        });
        //Add timestmap and sso comments to XML
        updateComments();

        showSuccessMessage("Adapter Settings updated !");
    }

    $scope.updateDomain = function(){
        var domainName = $scope.configObject.domain;
        var domainObject = $scope.domainsObject[domainName];

        $scope.machinesList = domainObject.machinesList;
        $scope.adapterProducts = domainObject.adapterProducts;

        //For initial Load
        $scope.bwProducts = {};
        angular.forEach($scope.bwProcessesInXML, function(bwProcess){
            $scope.bwProducts[bwProcess] = domainObject.bwProducts;
            $scope.updatePlugin(bwProcess);
        });

    }

    $scope.updatePlugin = function(bwProcess){
        var isREST = false, isSF = false;

        if($scope.configObject.pluginType){
            isREST = $scope.configObject.pluginType[bwProcess].REST;
            isSF = $scope.configObject.pluginType[bwProcess].SF;
        }
        
        if(isREST && isSF){
            $scope.bwProducts[bwProcess] = $scope.machinesList['RESTSF'];
        }else if(isREST){
            $scope.bwProducts[bwProcess] = $scope.machinesList['REST'];
        }else if(isSF){
            $scope.bwProducts[bwProcess] = $scope.machinesList['SF'];
        }else{
            $scope.bwProducts[bwProcess] = $scope.machinesList['none'];
        }
    }

    $scope.downloadXML = function() {
        
        var a = window.document.createElement('a');
        var xml = getXMLWithComments();
        xml = vkbeautify.xml(xml);
        a.href = window.URL.createObjectURL(new Blob([xml], {type: 'application/xml'}));
        a.download = $rootScope.dataObject.environment+'-'+$scope.configObject.applicationName+'.xml';

        // Append anchor to body.
        document.body.appendChild(a);
        a.click();

        // Remove anchor from body
        document.body.removeChild(a);
    };

    $scope.copyToClipboard = function(){
        
        var xml = getXMLWithComments();
        xml = vkbeautify.xml(xml);
        var aux = document.createElement("input");
        aux.setAttribute("value", xml);
        document.body.appendChild(aux);
        aux.select();
        document.execCommand("copy");
        document.body.removeChild(aux);
        showSuccessMessage("XML copied to clipboard !");
    }
    /*END OF METHODS CALLED FROM VIEW */

    /* EVENT METHODS */
    
    /* END OF EVENT METHODS */

    //CONTROLLER LOGIC
    {
        if(!$rootScope.dataObject){
            $location.path('/');
        }else{

            var x2js = new $window.X2JS();
            
            var xmlString = $rootScope.dataObject.xml;
            var environment = $rootScope.dataObject.environment;
            var sso = $rootScope.dataObject.sso;
            var inputType = $rootScope.dataObject.inputType;

            var jsonDocument = x2js.xml_str2json(xmlString);
            $scope.domObject = jsonDocument;
            var applicationName = jsonDocument.application._name;
            
            if(applicationName){
                var nameParts = applicationName.split("/");
                if(nameParts.length > 1){
                    $scope.configObject.location = nameParts[0];
                    $scope.configObject.applicationName = nameParts[nameParts.length-1];
                }else{
                    $scope.configObject.applicationName = nameParts[0];
                }
            }
            
            if(inputType == "XML"){
                var comments = getCommentFromXML(xmlString);
                if(comments && comments.lastIndexOf("domain:") != -1){
                    var domain = comments.substring(comments.lastIndexOf("domain:")+7, comments.lastIndexOf("-->"));
                    $scope.configObject.domain = domain;
                }
                $scope.comments = comments;
            }else if(inputType == "EAR"){
                removeSpacesInBindingNames();
            }
            
            getListOfAdaptersFromXML();
            getListOfProcessesFromXML();
            prepopopulateForm();
            getProducts();
            //console.log($scope.configObject.domain);
            $scope.xmlLoaded = true;
        }
    }
});