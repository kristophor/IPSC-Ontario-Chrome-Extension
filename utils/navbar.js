/* Shared native navigation: independent of official/extension Bootstrap versions. */
function replaceDropdownWithNavbar(){
 if(document.querySelector('#ipsc-navigation'))return;
 const old=document.querySelector('.navbar');if(!old)return;
 const nav=document.createElement('nav');nav.id='ipsc-navigation';nav.className='navbar';nav.setAttribute('aria-label','Official navigation');
 const copyLink=a=>{const link=document.createElement('a');link.textContent=a.textContent.trim();try{const u=new URL(a.getAttribute('href'),location.href);if(!/^https?:$/.test(u.protocol)||u.username||u.password)return null;link.href=u.href;}catch{return null;}return link;};
 const first=old.querySelector('a[href]'),brand=first&&copyLink(first);if(brand){brand.className='in-brand';nav.append(brand);}
 for(const group of old.querySelectorAll('.dropdown')){const details=document.createElement('details'),summary=document.createElement('summary');summary.textContent=group.querySelector('button,.dropbtn')?.textContent.trim()||'Menu';const menu=document.createElement('div');menu.className='in-menu';for(const a of group.querySelectorAll('.dropdown-content a[href],.dropdown-menu a[href]')){const link=copyLink(a);if(link)menu.append(link);}if(!menu.children.length)continue;details.append(summary,menu);nav.append(details);details.addEventListener('toggle',()=>{if(details.open)for(const other of nav.querySelectorAll('details'))if(other!==details)other.open=false;});}
 if(!nav.querySelector('details'))return;
 old.replaceWith(nav);
 nav.addEventListener('keydown',e=>{if(e.key==='Escape'){const d=e.target.closest('details');if(d){d.open=false;d.querySelector('summary').focus();e.stopPropagation();}}});
 document.addEventListener('click',e=>{if(!nav.contains(e.target))for(const d of nav.querySelectorAll('details'))d.open=false;});
}
function replaceLogout(){
 const nav=document.querySelector('#ipsc-navigation');if(!nav||nav.querySelector('.in-logout'))return;
 const control=[...document.querySelectorAll('[onclick]')].find(n=>/^(?:nav)?logout\s*\(/i.test(n.getAttribute('onclick').trim()));if(!control)return;
 control.classList.add('in-logout');if(!/^(A|BUTTON|INPUT)$/.test(control.tagName)){control.tabIndex=0;control.setAttribute('role','button');control.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();control.click();}});}nav.append(control);
}
function initializeSharedShell(){
 document.body.classList.add('ipsc-enhanced');replaceDropdownWithNavbar();replaceLogout();
}
function initializeBasicPage(){
 document.body.classList.add('ipsc-native-page');
 for(const table of document.querySelectorAll('table')){if(table.closest('#ipsc-navigation')||table.querySelector('table')||!table.querySelector('th')||table.rows.length<2)continue;table.classList.add('ipsc-native-table');const wrap=document.createElement('div');wrap.className='ipsc-native-scroll';table.before(wrap);wrap.append(table);}
}
  function addTabs() {
    var watchedUrl = chrome.runtime.getURL("watched.html");
    // Define the base URL for all event links
    var baseUrl = "/registration/Calendar.jsp";
  
    // Find the h3 element containing the Upcoming Events links
    var $upcomingEvents = $("h3:contains('Upcoming Events')");
  
    // Create a new ul element to hold the tabs and panels
    var $ul = $("<ul>").addClass("nav nav-tabs");
  
    // Create the "Upcoming Events" tab
    var $upcomingTab = $("<li>").addClass("nav-item").appendTo($ul);
    var $upcomingLinkTab = $("<a>").addClass("nav-link").attr("href", baseUrl).text("Upcoming Events").appendTo($upcomingTab);
  
    // Create the "Future Events" tab and panel
    var futureUrl = baseUrl + "?calendarScope=future";
    var $futureTab = $("<li>").addClass("nav-item").appendTo($ul);
    var $futureLinkTab = $("<a>").addClass("nav-link").attr("href", futureUrl).text("Future Events").appendTo($futureTab);
  
    // Create the "Past Events" tab and panel
    var pastUrl = baseUrl + "?calendarScope=past";
    var $pastTab = $("<li>").addClass("nav-item").appendTo($ul);
    var $pastLinkTab = $("<a>").addClass("nav-link").attr("href", pastUrl).text("Past Events").appendTo($pastTab);
  
    // Create the "Watched Events" tab
    var $watchedTab = $("<li>").addClass("nav-item").appendTo($ul);
    var $watchedLinkTab = $("<a>").addClass("nav-link").attr("href", "#").text("Watched Events").appendTo($watchedTab);

    var $registeredTab = $("<li>").addClass("nav-item").appendTo($ul);
    var $registeredLinkTab = $("<a>").addClass("nav-link").attr("href", "#registered").text("Registered Events").appendTo($registeredTab);

    var $registeredModal = $("<div>").addClass("modal fade").appendTo("body");
    var $registeredModalDialog = $("<div>").addClass("modal-dialog modal-lg").appendTo($registeredModal);
    var $registeredModalContent = $("<div>").addClass("modal-content").appendTo($registeredModalDialog);


    // Replace the original h3 element with the new ul element
    // $upcomingEvents.replaceWith($ul);

    // Add event listeners to the tabs to show the appropriate content
    $upcomingLinkTab.click(function () {
        window.location.href = $(this).attr("href");
    });

    $futureLinkTab.click(function () {
        window.location.href = $(this).attr("href");
    });

    $pastLinkTab.click(function () {
        window.location.href = $(this).attr("href");
    });
    $registeredLinkTab.click(function () {
        // Create the modal dialog
        $registeredModalContent.empty();
    
        // Add a header to the modal dialog
        var $registeredModalHeader = $("<div>").addClass("modal-header").appendTo($registeredModalContent);
        $("<h5>").addClass("modal-title").text("Registered Events").appendTo($registeredModalHeader);
        var $registeredCloseButton = $("<button>").addClass("btn-close").attr("type", "button").attr("data-bs-dismiss", "modal").appendTo($registeredModalHeader);
    
        // Add a body to the modal dialog
        var $registeredModalBody = $("<div>").addClass("modal-body").appendTo($registeredModalContent);
    
        // Select the table and iterate over each row
        var $registeredTable = $("<table>").addClass("table table-striped").appendTo($registeredModalBody);
        var $registeredTableHead = $("<thead>").appendTo($registeredTable);
        var $registeredTableHeaderRow = $("<tr>").appendTo($registeredTableHead);
        $("<th>").text("Date").appendTo($registeredTableHeaderRow);
        $("<th>").text("Event").appendTo($registeredTableHeaderRow);
        $("<th>").text("Club").appendTo($registeredTableHeaderRow);
        $("<th>").text("Name").appendTo($registeredTableHeaderRow);
        $("<th>").text("Registration").appendTo($registeredTableHeaderRow);
    
        var $registeredTableBody = $("<tbody>").appendTo($registeredTable);
    
        $("#matchesFuture tbody tr.registered").each(function () {
            var $row = $(this);
            var $cells = $row.find("td");
            var $newRow = $("<tr>").appendTo($registeredTableBody);
            $("<td>").text($($cells[0]).text().trim()).appendTo($newRow);
            $("<td>").text($($cells[1]).text().trim()).appendTo($newRow);
            $("<td>").text($($cells[2]).text().trim()).appendTo($newRow);
            $("<td>").text($($cells[3]).text().trim()).appendTo($newRow);
            $("<td>").html($($cells[4]).html().trim()).appendTo($newRow);
        });
    
        $registeredModal.modal("show");
    
        $('.modal-backdrop').remove();
        // Remove the modal dialog from the DOM when it is closed
        $registeredModal.on("hidden.bs.modal", function () {
            $(this).remove();
        });
    });

    $watchedLinkTab.click(function () {
        // Create the modal dialog
        var $modal = $("<div>").addClass("modal fade").appendTo("body");
        var $modalDialog = $("<div>").addClass("modal-dialog").appendTo($modal);
        var $modalContent = $("<div>").addClass("modal-content").appendTo($modalDialog);
      
        // Create a table element to hold the watched match data
        var $table = $("<table>").addClass("table table-striped").attr('name', 'watchedTable').appendTo($modalContent);
        var $thead = $("<thead>").appendTo($table);
        var $tr = $("<tr>").appendTo($thead);
        $("<th>").text("Date").appendTo($tr);
        $("<th>").text("Event").appendTo($tr);
        $("<th>").text("Club").appendTo($tr);
        $("<th>").text("Name").appendTo($tr);
        $("<th>").text("Registration").appendTo($tr);
        $("<th>").text("Watch").appendTo($tr);
      
        var $tbody = $("<tbody>").appendTo($table);
      
        // Load the watched matches from storage and add them to the table
        chrome.storage.sync.get("watchedMatches", function (data) {
            console.log(data)
          var watchedMatches = data.watchedMatches || [];
          console.log(watchedMatches)
          let linksUpdated = false;
          watchedMatches.forEach(function (match) {
            const link = resolveWatchLink(match);
            if (link && (match.url !== link.url || match.matchId !== link.matchId)) {
              match.url = link.url; match.matchId = link.matchId; linksUpdated = true;
            }
            var $row = $("<tr>").appendTo($tbody);
            $("<td>").text(match.date).appendTo($row);
            $("<td>").text(match.event).appendTo($row);
            $("<td>").text(match.club).appendTo($row);
            const $nameCell = $('<td>').appendTo($row);
            if (link) $('<a>').attr({href: link.url, target: '_blank', rel: 'noopener noreferrer'}).text(match.name).appendTo($nameCell);
            else $nameCell.text(match.name).append($('<small>').addClass('d-block text-muted').text('旧收藏缺少链接：在包含该赛事的 Future / Past 日历中打开 Watchlist 即可补齐。'));
            $("<td>").html(match.registration).appendTo($row);
            $("<td>").html('<button type="button" class="btn btn-danger unwatch-button" data-id="' 
                + match.id + '">Unwatch</button></td>').appendTo($row);
          });
        });
      
        // Add a close button to the modal header
        var $modalHeader = $("<div>").addClass("modal-header").appendTo($modalContent);
        var $closeButton = $("<button>")
          .addClass("btn-close")
          .attr({
            "type": "button",
            "data-bs-dismiss": "modal",
            "aria-label": "Close"
          })
          .appendTo($modalHeader);
      
        // Show the modal dialog
        $modal.modal("show");
        $('.modal-backdrop').remove();
        // Remove the modal dialog from the DOM when it is closed
        $modal.on("hidden.bs.modal", function () {
          $(this).remove();
          location.reload();
        });
      });
    $(document).on('click', '.unwatch-button', function(event) {
        var matchId = $(this).data('id');
        console.log(matchId)
        chrome.storage.sync.get('watchedMatches', function (result) {
            var watchedMatches = result.watchedMatches || [];
            var matchIndex = watchedMatches.findIndex(function (match) {
                return match.id === matchId;
            });
        
            if (matchIndex !== -1) {
                watchedMatches.splice(matchIndex, 1);
                chrome.storage.sync.set({ watchedMatches: sanitizeWatchedMatches(watchedMatches) }, function () {
                    console.log('Match removed from watched matches:', matchId);
                });
                $(event.target).closest('tr').remove();
            }
        });
    });
    // Highlight the active tab
    if (window.location.pathname === baseUrl && !window.location.search) {
        $upcomingLinkTab.addClass("active");
      } else if (window.location.search === "?calendarScope=future") {
        $futureLinkTab.addClass("active");
      } else if (window.location.search === "?calendarScope=past") {
        $pastLinkTab.addClass("active");
      } else if (window.location.pathname === watchedUrl) {
        $watchedLinkTab.addClass("active");
      }
  
    // Replace the original h3 element with the new ul element
    $upcomingEvents.replaceWith($ul);
  
    // Add an event listener to the future, past and watched tab links to redirect to the appropriate URL when clicked
    $futureLinkTab.add($pastLinkTab).add($watchedLinkTab).click(function () {
      window.location.href = $(this).attr("href");
      return false;
    });
  
    // Initialize the Bootstrap 5 tabs
    $ul.tab();
  }